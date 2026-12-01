import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { ServiceUnavailableError, NotFoundError } from '../../utils/errors.js';
import * as chatbotEvaluationsRepo from './chatbot-evaluations.repository.js';

/**
 * Service điều phối nghiệp vụ đánh giá Chatbot AI:
 * - Giao tiếp HTTP với Python AI Service (cổng 8001) qua Node 20 fetch
 * - Chuẩn hóa dữ liệu sang snake_case lưu DB
 * - Xử lý đánh giá đơn và đánh giá hàng loạt (batch isolation)
 * - Cung cấp dữ liệu thống kê Dashboard và xuất báo cáo CSV
 */

const EVALUATE_TIMEOUT_MS = 30000;
const BATCH_ITEM_DELAY_MS = 200;

/**
 * Gọi Python AI Service để tính toán các chỉ số BLEU, ROUGE, BERTScore.
 *
 * @param {Object} params
 * @param {string} [params.question]
 * @param {string} params.reference
 * @param {string} params.candidate
 * @param {string} [params.category]
 * @returns {Promise<Object>} Dữ liệu tính toán từ Python AI Service
 */
const callPythonEvaluationService = async ({ question, reference, candidate, category }) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), EVALUATE_TIMEOUT_MS);

  logger.info(
    {
      category: category || 'general',
      refLen: reference.length,
      candLen: candidate.length,
    },
    'Gọi AI Service đánh giá câu trả lời'
  );

  try {
    const response = await fetch(`${env.CHATBOT_SERVICE_URL}/api/v1/evaluate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        question: question || '',
        reference,
        candidate,
        category: category || 'general',
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      throw new ServiceUnavailableError(
        `AI Service trả lỗi (${response.status}): ${errBody.detail || response.statusText}`
      );
    }

    const json = await response.json();
    if (!json.success || !json.data) {
      throw new ServiceUnavailableError('AI Service trả về dữ liệu không hợp lệ');
    }

    return json.data;
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new ServiceUnavailableError('AI Service không phản hồi sau 30 giây (timeout)');
    }
    if (err.code === 'ECONNREFUSED' || err.cause?.code === 'ECONNREFUSED') {
      throw new ServiceUnavailableError(
        'Không thể kết nối đến AI Service. Vui lòng kiểm tra service chatbot (port 8001) đã chạy chưa.'
      );
    }
    if (err instanceof ServiceUnavailableError) {
      throw err;
    }

    logger.error({ err: err.message }, 'Lỗi gọi AI Service');
    throw new ServiceUnavailableError(`Lỗi kết nối AI Service: ${err.message}`);
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * 1. Đánh giá đơn lẻ 1 câu hỏi và lưu kết quả vào cơ sở dữ liệu.
 *
 * @param {Object} params
 * @param {string} [params.question]
 * @param {string} params.reference
 * @param {string} params.candidate
 * @param {string} [params.category]
 * @param {string} [params.sourceType]
 * @param {string} [params.userId]
 * @returns {Promise<{ record: Object, evaluation: Object }>}
 */
export const evaluateSingle = async ({
  question = '',
  reference,
  candidate,
  category = 'general',
  sourceType = 'manual',
  userId = null,
}) => {
  // 1. Gọi Python AI Service
  const evalData = await callPythonEvaluationService({
    question,
    reference,
    candidate,
    category,
  });

  // 2. Map dữ liệu sang cấu trúc bảng chatbot_evaluations
  const payload = {
    question: question || null,
    reference_answer: reference,
    candidate_answer: candidate,
    question_category: category || 'general',
    chatbot_version: 'v1.0.0-rag-gemini',
    source_type: sourceType,

    // BLEU scores
    bleu_score: evalData.bleu?.score ?? 0,
    bleu_1: evalData.bleu?.bleu_1 ?? 0,
    bleu_2: evalData.bleu?.bleu_2 ?? 0,
    bleu_3: evalData.bleu?.bleu_3 ?? 0,
    bleu_4: evalData.bleu?.bleu_4 ?? 0,

    // ROUGE scores
    rouge_1_precision: evalData.rouge?.rouge_1?.precision ?? 0,
    rouge_1_recall: evalData.rouge?.rouge_1?.recall ?? 0,
    rouge_1_f1: evalData.rouge?.rouge_1?.f1 ?? 0,

    rouge_2_precision: evalData.rouge?.rouge_2?.precision ?? 0,
    rouge_2_recall: evalData.rouge?.rouge_2?.recall ?? 0,
    rouge_2_f1: evalData.rouge?.rouge_2?.f1 ?? 0,

    rouge_l_precision: evalData.rouge?.rouge_l?.precision ?? 0,
    rouge_l_recall: evalData.rouge?.rouge_l?.recall ?? 0,
    rouge_l_f1: evalData.rouge?.rouge_l?.f1 ?? 0,

    // BERTScore
    bertscore_precision: evalData.bertscore?.precision ?? 0,
    bertscore_recall: evalData.bertscore?.recall ?? 0,
    bertscore_f1: evalData.bertscore?.f1 ?? 0,

    // Metadata & Audit
    evaluation_metadata: {
      ...(evalData.metadata || {}),
      warnings: evalData.warnings || [],
    },
    created_by: userId,
  };

  // 3. Lưu vào Supabase qua Repository
  const savedRecord = await chatbotEvaluationsRepo.createEvaluation(payload);

  // 4. Trả về cả record đã lưu và raw evaluation để FE hiển thị tokens/warnings
  return {
    record: savedRecord,
    evaluation: evalData,
  };
};

/**
 * 2. Đánh giá hàng loạt (Batch Evaluation) với cơ chế cách ly lỗi (fault tolerance).
 * Thực thi tuần tự kèm delay 200ms giữa các câu để tránh quá tải AI Service.
 *
 * @param {Object} params
 * @param {Array<Object>} params.items - Danh sách tối đa 100 câu hỏi
 * @param {string} [params.sourceType] - 'batch_test'
 * @param {string} [params.userId]
 * @returns {Promise<{ total: number, success_count: number, failed_count: number, results: Array<Object> }>}
 */
export const evaluateBatch = async ({
  items = [],
  sourceType = 'batch_test',
  userId = null,
}) => {
  const results = [];
  let successCount = 0;
  let failedCount = 0;

  logger.info({ totalItems: items.length }, 'Bắt đầu quy trình đánh giá hàng loạt (Batch Evaluation)');

  for (let index = 0; index < items.length; index += 1) {
    const item = items[index];

    try {
      const res = await evaluateSingle({
        question: item.question || '',
        reference: item.reference,
        candidate: item.candidate,
        category: item.category || 'general',
        sourceType,
        userId,
      });

      successCount += 1;
      results.push({
        index,
        success: true,
        record: res.record,
        evaluation: res.evaluation,
      });
    } catch (err) {
      failedCount += 1;
      logger.warn({ index, err: err.message }, 'Lỗi đánh giá câu hỏi trong batch');
      results.push({
        index,
        success: false,
        error: err.message || 'Lỗi không xác định khi đánh giá câu hỏi này',
      });
    }

    // Delay 200ms giữa các câu hỏi để giải phóng tải tài nguyên CPU/GPU
    if (index < items.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, BATCH_ITEM_DELAY_MS));
    }
  }

  return {
    total: items.length,
    success_count: successCount,
    failed_count: failedCount,
    results,
  };
};

/**
 * 3. Lấy danh sách lịch sử đánh giá (phân trang + lọc + format).
 *
 * @param {Object} options
 * @param {number} [options.page]
 * @param {number} [options.pageSize]
 * @param {string} [options.category]
 * @param {string} [options.dateFrom]
 * @param {string} [options.dateTo]
 * @param {string} [options.sort]
 * @returns {Promise<{ items: Array<Object>, pagination: Object }>}
 */
export const getEvaluationList = async ({
  page = 1,
  pageSize = 20,
  category,
  dateFrom,
  dateTo,
  sort = 'newest',
}) => {
  const currentPage = Math.max(1, Number(page) || 1);
  const limit = Math.max(1, Math.min(100, Number(pageSize) || 20));
  const offset = (currentPage - 1) * limit;

  const { items, total } = await chatbotEvaluationsRepo.findEvaluations({
    limit,
    offset,
    category,
    dateFrom,
    dateTo,
    sort,
  });

  return {
    items,
    pagination: {
      total,
      page: currentPage,
      pageSize: limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

/**
 * 4. Lấy chi tiết một bản ghi đánh giá theo ID.
 *
 * @param {string} id - UUID bản ghi
 * @returns {Promise<Object>}
 */
export const getEvaluationDetail = async (id) => {
  const record = await chatbotEvaluationsRepo.findEvaluationById(id);

  if (!record) {
    throw new NotFoundError('Bản ghi đánh giá');
  }

  return record;
};

/**
 * 5. Xóa một bản ghi đánh giá theo ID.
 *
 * @param {string} id - UUID bản ghi cần xóa
 * @returns {Promise<Object>} Bản ghi vừa xóa
 */
export const removeEvaluation = async (id) => {
  const deletedRecord = await chatbotEvaluationsRepo.deleteEvaluationById(id);

  if (!deletedRecord) {
    throw new NotFoundError('Bản ghi đánh giá');
  }

  return deletedRecord;
};

/**
 * 6. Lấy số liệu thống kê tổng hợp phục vụ Dashboard.
 *
 * @param {Object} options
 * @param {string} [options.dateFrom]
 * @param {string} [options.dateTo]
 * @param {string} [options.category]
 * @param {string} [options.sourceType]
 * @returns {Promise<{ overview: Object, byCategory: Array<Object> }>}
 */
export const getDashboardStats = async ({ dateFrom, dateTo, category, sourceType }) => {
  const [overview, byCategory] = await Promise.all([
    chatbotEvaluationsRepo.getStats({ dateFrom, dateTo, category, sourceType }),
    chatbotEvaluationsRepo.getStatsByCategory({ dateFrom, dateTo, sourceType }),
  ]);

  return {
    overview,
    byCategory,
  };
};

/**
 * 7. Chuẩn bị dữ liệu xuất báo cáo CSV (dạng phẳng, không phân trang).
 *
 * @param {Object} options
 * @param {string} [options.category]
 * @param {string} [options.dateFrom]
 * @param {string} [options.dateTo]
 * @returns {Promise<{ items: Array<Object>, filename: string }>}
 */
export const prepareExportData = async ({ category, dateFrom, dateTo }) => {
  const rawItems = await chatbotEvaluationsRepo.findAllForExport({ category, dateFrom, dateTo });

  // Map sang định dạng phẳng thân thiện với CSV/Excel
  const flatItems = rawItems.map((item, idx) => ({
    stt: idx + 1,
    id: item.id,
    question: item.question || '',
    reference_answer: item.reference_answer,
    candidate_answer: item.candidate_answer,
    category: item.question_category,
    source_type: item.source_type,
    bleu_score: Number(item.bleu_score),
    bleu_1: Number(item.bleu_1),
    bleu_2: Number(item.bleu_2),
    bleu_3: Number(item.bleu_3),
    bleu_4: Number(item.bleu_4),
    rouge_1_f1: Number(item.rouge_1_f1),
    rouge_2_f1: Number(item.rouge_2_f1),
    rouge_l_f1: Number(item.rouge_l_f1),
    bertscore_precision: Number(item.bertscore_precision),
    bertscore_recall: Number(item.bertscore_recall),
    bertscore_f1: Number(item.bertscore_f1),
    created_at: item.created_at,
  }));

  const dateStr = new Date().toISOString().split('T')[0];
  const filename = `chatbot_evaluations_${dateStr}.csv`;

  return {
    items: flatItems,
    filename,
  };
};
