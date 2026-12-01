import { supabaseAdmin } from '../../config/supabase.js';
import { logger } from '../../config/logger.js';
import { InternalError } from '../../utils/errors.js';

/**
 * Repository tương tác cơ sở dữ liệu Supabase cho bảng chatbot_evaluations.
 * Tuân thủ quy chuẩn: Chỉ thao tác DB, không chứa business logic, xử lý lỗi qua InternalError.
 */

const TABLE_NAME = 'chatbot_evaluations';

/**
 * Tạo 1 bản ghi đánh giá câu trả lời Chatbot mới.
 *
 * @param {Object} payload - Dữ liệu đã chuẩn hóa snake_case
 * @returns {Promise<Object>} Bản ghi vừa được tạo
 */
export const createEvaluation = async (payload) => {
  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .insert(payload)
    .select()
    .single();

  if (error) {
    logger.error({ err: error.message, code: error.code }, 'Lỗi lưu bản ghi đánh giá vào Supabase');
    throw new InternalError(`Lỗi lưu kết quả đánh giá: ${error.message}`);
  }

  return data;
};

/**
 * Tạo nhiều bản ghi đánh giá cùng lúc (bulk insert cho batch evaluation).
 *
 * @param {Array<Object>} payloadArray - Mảng các bản ghi đã chuẩn hóa
 * @returns {Promise<Array<Object>>} Danh sách các bản ghi vừa được tạo
 */
export const createManyEvaluations = async (payloadArray) => {
  if (!payloadArray || payloadArray.length === 0) {
    return [];
  }

  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .insert(payloadArray)
    .select();

  if (error) {
    logger.error({ err: error.message, count: payloadArray.length }, 'Lỗi lưu danh sách đánh giá batch vào Supabase');
    throw new InternalError(`Lỗi lưu danh sách đánh giá hàng loạt: ${error.message}`);
  }

  return data || [];
};

/**
 * Lấy danh sách đánh giá có phân trang, hỗ trợ bộ lọc và sắp xếp.
 *
 * @param {Object} options
 * @param {number} options.limit - Số bản ghi mỗi trang (mặc định 20)
 * @param {number} options.offset - Vị trí bắt đầu
 * @param {string} [options.category] - Lọc theo nhóm câu hỏi
 * @param {string} [options.dateFrom] - Lọc từ ngày (ISO format)
 * @param {string} [options.dateTo] - Lọc đến ngày (ISO format)
 * @param {string} [options.sort] - 'newest' | 'oldest' | 'bleu_desc' | 'bleu_asc' | 'bertscore_desc' | 'bertscore_asc'
 * @returns {Promise<{ items: Array<Object>, total: number }>}
 */
export const findEvaluations = async ({
  limit = 20,
  offset = 0,
  category,
  dateFrom,
  dateTo,
  sort = 'newest',
} = {}) => {
  let query = supabaseAdmin
    .from(TABLE_NAME)
    .select('*', { count: 'exact' });

  // 1. Áp dụng các bộ lọc
  if (category) {
    query = query.eq('question_category', category);
  }
  if (dateFrom) {
    query = query.gte('created_at', dateFrom);
  }
  if (dateTo) {
    query = query.lte('created_at', dateTo);
  }

  // 2. Áp dụng sắp xếp
  switch (sort) {
    case 'oldest':
      query = query.order('created_at', { ascending: true });
      break;
    case 'bleu_desc':
      query = query.order('bleu_score', { ascending: false });
      break;
    case 'bleu_asc':
      query = query.order('bleu_score', { ascending: true });
      break;
    case 'bertscore_desc':
      query = query.order('bertscore_f1', { ascending: false });
      break;
    case 'bertscore_asc':
      query = query.order('bertscore_f1', { ascending: true });
      break;
    case 'newest':
    default:
      query = query.order('created_at', { ascending: false });
      break;
  }

  // 3. Phân trang
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;

  if (error) {
    logger.error({ err: error.message }, 'Lỗi truy vấn danh sách chatbot_evaluations');
    throw new InternalError(`Lỗi truy vấn lịch sử đánh giá: ${error.message}`);
  }

  return {
    items: data || [],
    total: count || 0,
  };
};

/**
 * Lấy chi tiết một bản ghi đánh giá theo UUID.
 *
 * @param {string} id - UUID bản ghi
 * @returns {Promise<Object|null>}
 */
export const findEvaluationById = async (id) => {
  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) {
    logger.error({ err: error.message, id }, 'Lỗi tìm bản ghi chatbot_evaluations theo ID');
    throw new InternalError(`Lỗi tìm bản ghi đánh giá: ${error.message}`);
  }

  return data || null;
};

/**
 * Xóa một bản ghi đánh giá theo UUID.
 *
 * @param {string} id - UUID bản ghi cần xóa
 * @returns {Promise<Object|null>} Bản ghi vừa bị xóa hoặc null nếu không tồn tại
 */
export const deleteEvaluationById = async (id) => {
  const { data, error } = await supabaseAdmin
    .from(TABLE_NAME)
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) {
    logger.error({ err: error.message, id }, 'Lỗi xóa bản ghi chatbot_evaluations');
    throw new InternalError(`Lỗi xóa bản ghi đánh giá: ${error.message}`);
  }

  return data || null;
};

/**
 * Lấy toàn bộ bản ghi theo bộ lọc phục vụ xuất báo cáo CSV/Excel (không phân trang).
 *
 * @param {Object} options
 * @param {string} [options.category] - Lọc theo nhóm câu hỏi
 * @param {string} [options.dateFrom] - Lọc từ ngày
 * @param {string} [options.dateTo] - Lọc đến ngày
 * @returns {Promise<Array<Object>>}
 */
export const findAllForExport = async ({ category, dateFrom, dateTo } = {}) => {
  let query = supabaseAdmin
    .from(TABLE_NAME)
    .select('*')
    .order('created_at', { ascending: false });

  if (category) {
    query = query.eq('question_category', category);
  }
  if (dateFrom) {
    query = query.gte('created_at', dateFrom);
  }
  if (dateTo) {
    query = query.lte('created_at', dateTo);
  }

  const { data, error } = await query;

  if (error) {
    logger.error({ err: error.message }, 'Lỗi truy vấn dữ liệu xuất báo cáo đánh giá');
    throw new InternalError(`Lỗi lấy dữ liệu xuất báo cáo: ${error.message}`);
  }

  return data || [];
};

/**
 * Gọi Stored Function RPC: get_evaluation_stats.
 * Lấy các chỉ số KPI thống kê tổng hợp cho Dashboard (BLEU, ROUGE, BERTScore).
 *
 * @param {Object} options
 * @param {string} [options.dateFrom]
 * @param {string} [options.dateTo]
 * @param {string} [options.category]
 * @param {string} [options.sourceType]
 * @returns {Promise<Object>} JSON thống kê KPI
 */
export const getStats = async ({ dateFrom, dateTo, category, sourceType } = {}) => {
  const { data, error } = await supabaseAdmin.rpc('get_evaluation_stats', {
    p_date_from: dateFrom || null,
    p_date_to: dateTo || null,
    p_category: category || null,
    p_source_type: sourceType || null,
  });

  if (error) {
    logger.error({ err: error.message }, 'Lỗi gọi RPC get_evaluation_stats');
    throw new InternalError(`Lỗi tính toán thống kê đánh giá: ${error.message}`);
  }

  return data || {};
};

/**
 * Gọi Stored Function RPC: get_evaluation_stats_by_category.
 * Lấy điểm số trung bình phân nhóm theo danh mục câu hỏi phục vụ biểu đồ Recharts.
 *
 * @param {Object} options
 * @param {string} [options.dateFrom]
 * @param {string} [options.dateTo]
 * @param {string} [options.sourceType]
 * @returns {Promise<Array<Object>>} Mảng thống kê từng category
 */
export const getStatsByCategory = async ({ dateFrom, dateTo, sourceType } = {}) => {
  const { data, error } = await supabaseAdmin.rpc('get_evaluation_stats_by_category', {
    p_date_from: dateFrom || null,
    p_date_to: dateTo || null,
    p_source_type: sourceType || null,
  });

  if (error) {
    logger.error({ err: error.message }, 'Lỗi gọi RPC get_evaluation_stats_by_category');
    throw new InternalError(`Lỗi tính toán thống kê theo danh mục: ${error.message}`);
  }

  return data || [];
};
