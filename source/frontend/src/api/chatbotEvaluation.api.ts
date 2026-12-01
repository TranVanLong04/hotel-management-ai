import api from './axios';
import type {
  ChatbotEvaluationRecord,
  ChatbotEvaluationListResponse,
  ChatbotEvaluationStatsResponse,
  EvaluateSinglePayload,
  EvaluateBatchPayload,
  ChatbotEvaluationFilters,
  ChatbotEvaluationStatsFilters,
} from '@/types';

/**
 * Kiểu kết quả trả về khi đánh giá đơn lẻ (chứa cả record DB và raw NLP metrics)
 */
export interface EvaluateSingleResult {
  record: ChatbotEvaluationRecord;
  evaluation: {
    question?: string;
    category?: string;
    bleu: {
      score: number;
      bleu_1: number;
      bleu_2: number;
      bleu_3: number;
      bleu_4: number;
      type: string;
    };
    rouge: {
      rouge_1: { precision: number; recall: number; f1: number };
      rouge_2: { precision: number; recall: number; f1: number };
      rouge_l: { precision: number; recall: number; f1: number };
    };
    bertscore: {
      precision: number;
      recall: number;
      f1: number;
      model: string;
      truncated: boolean;
    };
    tokens: {
      reference_tokens: string[];
      candidate_tokens: string[];
    };
    warnings: string[];
    metadata: Record<string, unknown>;
  };
}

/**
 * Kiểu kết quả trả về khi đánh giá hàng loạt (Batch Evaluation)
 */
export interface EvaluateBatchResult {
  total: number;
  success_count: number;
  failed_count: number;
  results: Array<{
    index: number;
    success: boolean;
    record?: ChatbotEvaluationRecord;
    evaluation?: EvaluateSingleResult['evaluation'];
    error?: string;
  }>;
}

/**
 * 1. Đánh giá đơn lẻ một câu hỏi
 * POST /api/chatbot-evaluations
 */
export const evaluateSingle = async (
  payload: EvaluateSinglePayload
): Promise<EvaluateSingleResult> => {
  const response = (await api.post('/chatbot-evaluations', payload)) as unknown as {
    success: boolean;
    data: EvaluateSingleResult;
    message: string;
  };
  return response.data;
};

/**
 * 2. Đánh giá hàng loạt danh sách câu hỏi
 * POST /api/chatbot-evaluations/batch
 */
export const evaluateBatch = async (
  payload: EvaluateBatchPayload
): Promise<EvaluateBatchResult> => {
  const response = (await api.post('/chatbot-evaluations/batch', payload)) as unknown as {
    success: boolean;
    data: EvaluateBatchResult;
    message: string;
  };
  return response.data;
};

/**
 * 3. Lấy danh sách lịch sử đánh giá (phân trang + bộ lọc)
 * GET /api/chatbot-evaluations
 */
export const getEvaluations = async (
  filters: ChatbotEvaluationFilters = {}
): Promise<ChatbotEvaluationListResponse> => {
  const response = (await api.get('/chatbot-evaluations', {
    params: filters,
  })) as unknown as {
    success: boolean;
    data: ChatbotEvaluationListResponse;
    message: string;
  };
  return response.data;
};

/**
 * 4. Lấy chi tiết một bản ghi đánh giá theo ID
 * GET /api/chatbot-evaluations/:id
 */
export const getEvaluationDetail = async (
  id: string
): Promise<ChatbotEvaluationRecord> => {
  const response = (await api.get(`/chatbot-evaluations/${id}`)) as unknown as {
    success: boolean;
    data: ChatbotEvaluationRecord;
    message: string;
  };
  return response.data;
};

/**
 * 5. Xóa một bản ghi đánh giá theo ID
 * DELETE /api/chatbot-evaluations/:id
 */
export const deleteEvaluation = async (
  id: string
): Promise<ChatbotEvaluationRecord> => {
  const response = (await api.delete(`/chatbot-evaluations/${id}`)) as unknown as {
    success: boolean;
    data: ChatbotEvaluationRecord;
    message: string;
  };
  return response.data;
};

/**
 * 6. Lấy số liệu thống kê tổng hợp phục vụ Dashboard
 * GET /api/chatbot-evaluations/stats
 */
export const getStats = async (
  filters: ChatbotEvaluationStatsFilters = {}
): Promise<ChatbotEvaluationStatsResponse> => {
  const response = (await api.get('/chatbot-evaluations/stats', {
    params: filters,
  })) as unknown as {
    success: boolean;
    data: ChatbotEvaluationStatsResponse;
    message: string;
  };
  return response.data;
};

/**
 * 7. Xuất dữ liệu lịch sử đánh giá ra file CSV và kích hoạt tải về trình duyệt
 * GET /api/chatbot-evaluations/export
 */
export const exportEvaluations = async (
  filters: ChatbotEvaluationStatsFilters = {}
): Promise<void> => {
  // Với responseType: 'blob', Axios interceptor trả về trực tiếp response.data là Blob
  const rawResponse = await api.get('/chatbot-evaluations/export', {
    params: filters,
    responseType: 'blob',
  });

  const blob =
    rawResponse instanceof Blob
      ? rawResponse
      : new Blob([rawResponse as unknown as BlobPart], {
          type: 'text/csv;charset=utf-8;',
        });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStr = new Date().toISOString().split('T')[0];

  link.href = url;
  link.setAttribute('download', `chatbot_evaluations_${dateStr}.csv`);
  document.body.appendChild(link);
  link.click();

  // Dọn dẹp DOM node và URL object giải phóng bộ nhớ
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const chatbotEvaluationApi = {
  evaluateSingle,
  evaluateBatch,
  getEvaluations,
  getEvaluationDetail,
  deleteEvaluation,
  getStats,
  exportEvaluations,
};

export default chatbotEvaluationApi;
