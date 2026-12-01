import { z } from 'zod';

/**
 * Validation Schemas cho module Chatbot Evaluations (dùng thư viện Zod).
 * Tuân thủ quy chuẩn: Wrap schema theo { body, query, params }, dùng z.coerce.number() cho query.
 */

// Helper validate ngày linh hoạt (hỗ trợ cả chuỗi rỗng từ input date HTML, YYYY-MM-DD và ISO 8601)
const flexibleDateString = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z
    .string()
    .refine((val) => !isNaN(Date.parse(val)), {
      message: 'Định dạng ngày không hợp lệ (hỗ trợ YYYY-MM-DD hoặc ISO 8601)',
    })
    .optional()
);

/**
 * 1. Schema tạo đánh giá đơn lẻ
 * POST /api/chatbot-evaluations
 */
export const createEvaluationSchema = z.object({
  body: z.object({
    question: z
      .string()
      .max(2000, 'Câu hỏi không được vượt quá 2000 ký tự')
      .optional()
      .default(''),
    reference: z
      .string({ required_error: 'Câu trả lời chuẩn (reference) là bắt buộc' })
      .trim()
      .min(1, 'Câu trả lời chuẩn không được để trống')
      .max(2000, 'Câu trả lời chuẩn không được vượt quá 2000 ký tự'),
    candidate: z
      .string({ required_error: 'Câu trả lời chatbot (candidate) là bắt buộc' })
      .trim()
      .min(1, 'Câu trả lời chatbot không được để trống')
      .max(2000, 'Câu trả lời chatbot không được vượt quá 2000 ký tự'),
    category: z
      .string()
      .max(100, 'Tên danh mục không được vượt quá 100 ký tự')
      .optional()
      .default('general'),
    source_type: z
      .enum(['manual', 'history', 'batch_test'], {
        errorMap: () => ({ message: 'source_type phải là manual, history hoặc batch_test' }),
      })
      .optional()
      .default('manual'),
  }),
});

/**
 * 2. Schema đánh giá hàng loạt
 * POST /api/chatbot-evaluations/batch
 */
export const batchEvaluationSchema = z.object({
  body: z.object({
    items: z
      .array(
        z.object({
          question: z
            .string()
            .max(2000, 'Câu hỏi không được vượt quá 2000 ký tự')
            .optional()
            .default(''),
          reference: z
            .string({ required_error: 'Câu trả lời chuẩn là bắt buộc' })
            .trim()
            .min(1, 'Câu trả lời chuẩn không được để trống')
            .max(2000, 'Câu trả lời chuẩn không được vượt quá 2000 ký tự'),
          candidate: z
            .string({ required_error: 'Câu trả lời chatbot là bắt buộc' })
            .trim()
            .min(1, 'Câu trả lời chatbot không được để trống')
            .max(2000, 'Câu trả lời chatbot không được vượt quá 2000 ký tự'),
          category: z
            .string()
            .max(100, 'Tên danh mục không được vượt quá 100 ký tự')
            .optional()
            .default('general'),
        })
      )
      .min(1, 'Cần ít nhất 1 câu hỏi để thực hiện đánh giá hàng loạt')
      .max(100, 'Tối đa 100 câu hỏi mỗi lần đánh giá hàng loạt'),
    source_type: z
      .enum(['manual', 'history', 'batch_test'], {
        errorMap: () => ({ message: 'source_type phải là manual, history hoặc batch_test' }),
      })
      .optional()
      .default('batch_test'),
  }),
});

/**
 * 3. Schema lấy danh sách đánh giá có phân trang & bộ lọc
 * GET /api/chatbot-evaluations
 */
export const queryEvaluationSchema = z.object({
  query: z.object({
    page: z.coerce.number().int().min(1, 'Trang phải lớn hơn hoặc bằng 1').default(1),
    page_size: z.coerce.number().int().min(1).max(100, 'Kích thước trang tối đa 100').default(20),
    category: z.string().max(100).optional(),
    date_from: flexibleDateString,
    date_to: flexibleDateString,
    sort: z
      .enum(['newest', 'oldest', 'bleu_desc', 'bleu_asc', 'bertscore_desc', 'bertscore_asc'], {
        errorMap: () => ({ message: 'Kiểu sắp xếp sort không hợp lệ' }),
      })
      .default('newest'),
  }),
});

/**
 * 4. Schema truy vấn thống kê Dashboard & xuất báo cáo
 * GET /api/chatbot-evaluations/stats & GET /api/chatbot-evaluations/export
 */
export const statsQuerySchema = z.object({
  query: z.object({
    date_from: flexibleDateString,
    date_to: flexibleDateString,
    category: z.string().max(100).optional(),
    source_type: z.enum(['manual', 'history', 'batch_test']).optional(),
  }),
});

/**
 * 5. Schema lấy ID từ route params
 * GET /api/chatbot-evaluations/:id & DELETE /api/chatbot-evaluations/:id
 */
export const evaluationIdParamSchema = z.object({
  params: z.object({
    id: z.string().uuid('ID bản ghi đánh giá không hợp lệ (phải là UUID)'),
  }),
});
