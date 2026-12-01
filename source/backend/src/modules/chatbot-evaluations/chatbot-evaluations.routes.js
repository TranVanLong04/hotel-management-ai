import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware.js';
import { requireAdmin } from '../../middlewares/role.middleware.js';
import { validate } from '../../middlewares/validate.middleware.js';
import {
  createEvaluationSchema,
  batchEvaluationSchema,
  queryEvaluationSchema,
  statsQuerySchema,
  evaluationIdParamSchema,
} from './chatbot-evaluations.validation.js';
import * as chatbotEvaluationsController from './chatbot-evaluations.controller.js';

const router = Router();

/**
 * Tất cả các routes Đánh giá Chatbot AI đều yêu cầu xác thực Admin
 */
router.use(authenticate, requireAdmin);

/**
 * 1. POST /api/chatbot-evaluations
 * Đánh giá đơn lẻ 1 câu hỏi
 */
router.post(
  '/',
  validate(createEvaluationSchema),
  chatbotEvaluationsController.createEvaluation
);

/**
 * 2. POST /api/chatbot-evaluations/batch
 * Đánh giá hàng loạt danh sách câu hỏi (tối đa 100 câu)
 */
router.post(
  '/batch',
  validate(batchEvaluationSchema),
  chatbotEvaluationsController.createBatchEvaluation
);

/**
 * 3. GET /api/chatbot-evaluations
 * Lấy danh sách lịch sử đánh giá (phân trang + bộ lọc + sắp xếp)
 */
router.get(
  '/',
  validate(queryEvaluationSchema),
  chatbotEvaluationsController.getEvaluations
);

/**
 * 4. GET /api/chatbot-evaluations/stats
 * Thống kê tổng hợp phục vụ KPI cards và biểu đồ Dashboard
 * Lưu ý: Phải đặt trước route /:id để tránh conflict param
 */
router.get(
  '/stats',
  validate(statsQuerySchema),
  chatbotEvaluationsController.getStats
);

/**
 * 5. GET /api/chatbot-evaluations/export
 * Xuất dữ liệu đánh giá ra định dạng CSV (hỗ trợ Excel UTF-8 BOM)
 * Lưu ý: Phải đặt trước route /:id để tránh conflict param
 */
router.get(
  '/export',
  validate(statsQuerySchema),
  chatbotEvaluationsController.exportEvaluations
);

/**
 * 6. GET /api/chatbot-evaluations/:id
 * Lấy thông tin chi tiết một bản ghi đánh giá theo UUID
 */
router.get(
  '/:id',
  validate(evaluationIdParamSchema),
  chatbotEvaluationsController.getEvaluationDetail
);

/**
 * 7. DELETE /api/chatbot-evaluations/:id
 * Xóa một bản ghi đánh giá theo UUID
 */
router.delete(
  '/:id',
  validate(evaluationIdParamSchema),
  chatbotEvaluationsController.deleteEvaluation
);

export default router;
