import { asyncHandler } from '../../utils/asyncHandler.js';
import * as chatbotEvaluationsService from './chatbot-evaluations.service.js';

/**
 * Controller điều phối các HTTP request/response cho module Chatbot Evaluations.
 * Tuân thủ quy chuẩn: Wrap qua asyncHandler, format response { success: true, data, message }.
 */

/**
 * 1. POST /api/chatbot-evaluations
 * Đánh giá đơn lẻ một câu hỏi và lưu vào DB.
 */
export const createEvaluation = asyncHandler(async (req, res) => {
  const { question, reference, candidate, category, source_type } = req.body;
  const userId = req.user?.sub || null; // Lấy UUID user từ JWT token payload qua authenticate middleware

  const result = await chatbotEvaluationsService.evaluateSingle({
    question,
    reference,
    candidate,
    category,
    sourceType: source_type,
    userId,
  });

  return res.status(201).json({
    success: true,
    data: result,
    message: 'Đánh giá câu trả lời Chatbot AI thành công',
  });
});

/**
 * 2. POST /api/chatbot-evaluations/batch
 * Đánh giá hàng loạt danh sách câu hỏi (tối đa 100 câu).
 */
export const createBatchEvaluation = asyncHandler(async (req, res) => {
  const { items, source_type } = req.body;
  const userId = req.user?.sub || null;

  const result = await chatbotEvaluationsService.evaluateBatch({
    items,
    sourceType: source_type,
    userId,
  });

  return res.status(200).json({
    success: true,
    data: result,
    message: `Hoàn tất đánh giá hàng loạt: ${result.success_count}/${result.total} câu thành công`,
  });
});

/**
 * 3. GET /api/chatbot-evaluations
 * Lấy danh sách lịch sử đánh giá có phân trang, lọc và sắp xếp.
 */
export const getEvaluations = asyncHandler(async (req, res) => {
  const { page, page_size, category, date_from, date_to, sort } = req.query;

  const result = await chatbotEvaluationsService.getEvaluationList({
    page,
    pageSize: page_size,
    category,
    dateFrom: date_from,
    dateTo: date_to,
    sort,
  });

  return res.status(200).json({
    success: true,
    data: result,
    message: 'Lấy danh sách lịch sử đánh giá thành công',
  });
});

/**
 * 4. GET /api/chatbot-evaluations/:id
 * Lấy chi tiết một bản ghi đánh giá theo ID.
 */
export const getEvaluationDetail = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const record = await chatbotEvaluationsService.getEvaluationDetail(id);

  return res.status(200).json({
    success: true,
    data: record,
    message: 'Lấy chi tiết đánh giá thành công',
  });
});

/**
 * 5. DELETE /api/chatbot-evaluations/:id
 * Xóa một bản ghi đánh giá theo ID.
 */
export const deleteEvaluation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const deleted = await chatbotEvaluationsService.removeEvaluation(id);

  return res.status(200).json({
    success: true,
    data: deleted,
    message: 'Xóa bản ghi đánh giá thành công',
  });
});

/**
 * 6. GET /api/chatbot-evaluations/stats
 * Lấy số liệu thống kê tổng hợp (KPI cards + phân nhóm theo Category) cho Dashboard.
 */
export const getStats = asyncHandler(async (req, res) => {
  const { date_from, date_to, category, source_type } = req.query;

  const result = await chatbotEvaluationsService.getDashboardStats({
    dateFrom: date_from,
    dateTo: date_to,
    category,
    sourceType: source_type,
  });

  return res.status(200).json({
    success: true,
    data: result,
    message: 'Lấy thống kê đánh giá Chatbot thành công',
  });
});

/**
 * 7. GET /api/chatbot-evaluations/export
 * Xuất dữ liệu lịch sử đánh giá ra định dạng file CSV (kèm BOM UTF-8 cho Microsoft Excel).
 */
export const exportEvaluations = asyncHandler(async (req, res) => {
  const { category, date_from, date_to } = req.query;

  const { items, filename } = await chatbotEvaluationsService.prepareExportData({
    category,
    dateFrom: date_from,
    dateTo: date_to,
  });

  if (!items || items.length === 0) {
    return res.status(200).json({
      success: true,
      data: [],
      message: 'Không có dữ liệu để xuất báo cáo',
    });
  }

  // Chuyển array object thành định dạng CSV chuẩn
  const headers = Object.keys(items[0]);
  const csvRows = [
    headers.join(','),
    ...items.map((row) =>
      headers
        .map((header) => {
          const val = row[header];
          const str = val === null || val === undefined ? '' : String(val);
          // Escape dấu " thành "" và bọc toàn bộ giá trị trong cặp dấu nháy kép
          return `"${str.replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ];

  // Thêm BOM UTF-8 (\uFEFF) để Excel hiển thị đúng tiếng Việt có dấu
  const csvContent = '\uFEFF' + csvRows.join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.send(csvContent);
});
