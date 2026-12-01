import { useState } from 'react';
import { createPortal } from 'react-dom';
import dayjs from 'dayjs';
import {
  Download,
  RotateCcw,
  Eye,
  Trash2,
  Calendar,
  Filter,
  ArrowUpDown,
  History,
  X,
  CheckCircle2,
  AlertTriangle,
  FileText,
  BrainCircuit,
  AlignLeft,
  MessageSquare,
  HelpCircle,
} from 'lucide-react';
import type {
  ChatbotEvaluationRecord,
  ChatbotEvaluationPagination,
  ChatbotEvaluationFilters,
  ChatbotEvaluationStatsFilters,
} from '@/types';

interface HistoryTabProps {
  evaluations: ChatbotEvaluationRecord[];
  pagination: ChatbotEvaluationPagination;
  filters: ChatbotEvaluationFilters;
  loadingList: boolean;
  exporting: boolean;
  onFilterChange: React.Dispatch<React.SetStateAction<ChatbotEvaluationFilters>>;
  onDelete: (id: string) => Promise<boolean>;
  onExport: (filters?: ChatbotEvaluationStatsFilters) => Promise<void>;
}

const CATEGORY_OPTIONS = [
  { value: '', label: 'Tất cả danh mục' },
  { value: 'general', label: 'Chung / Tổng quan' },
  { value: 'room_pricing', label: 'Giá phòng & Đặt phòng' },
  { value: 'checkin_checkout', label: 'Nhận / Trả phòng' },
  { value: 'services', label: 'Dịch vụ & Tiện ích' },
  { value: 'dining', label: 'Nhà hàng & Ẩm thực' },
  { value: 'policy', label: 'Chính sách & Quy định' },
  { value: 'location', label: 'Vị trí & Di chuyển' },
];

const SORT_OPTIONS: Array<{ value: ChatbotEvaluationFilters['sort']; label: string }> = [
  { value: 'newest', label: 'Mới nhất trước' },
  { value: 'oldest', label: 'Cũ nhất trước' },
  { value: 'bleu_desc', label: 'BLEU Score cao nhất' },
  { value: 'bleu_asc', label: 'BLEU Score thấp nhất' },
  { value: 'bertscore_desc', label: 'BERTScore F1 cao nhất' },
  { value: 'bertscore_asc', label: 'BERTScore F1 thấp nhất' },
];

const formatPercent = (val?: number | null): string => {
  if (val === undefined || val === null || isNaN(Number(val))) return '0.0%';
  return `${(Number(val) * 100).toFixed(1)}%`;
};

const formatDecimal = (val?: number | null): string => {
  if (val === undefined || val === null || isNaN(Number(val))) return '0.0000';
  return Number(val).toFixed(4);
};

export function HistoryTab({
  evaluations,
  pagination,
  filters,
  loadingList,
  exporting,
  onFilterChange,
  onDelete,
  onExport,
}: HistoryTabProps) {
  // Modal state
  const [selectedRecord, setSelectedRecord] = useState<ChatbotEvaluationRecord | null>(null);

  // Helper trích xuất an toàn dữ liệu từ evaluation_metadata (JSONB)
  const getMetadata = (record: ChatbotEvaluationRecord) => {
    const meta = (record.evaluation_metadata || {}) as {
      warnings?: string[];
      reference_tokens?: string[];
      candidate_tokens?: string[];
      bertscore_truncated?: boolean;
      tokenizer?: string;
      bertscore_model?: string;
    };
    return {
      warnings: meta.warnings || [],
      reference_tokens: meta.reference_tokens || [],
      candidate_tokens: meta.candidate_tokens || [],
      bertscore_truncated: meta.bertscore_truncated || false,
    };
  };

  // Helper cập nhật filters
  const updateFilters = (newFilters: Partial<ChatbotEvaluationFilters>) => {
    onFilterChange((prev) => ({ ...prev, ...newFilters }));
  };

  // Xử lý xóa bản ghi
  const handleDelete = async (id: string) => {
    if (window.confirm('Bạn có chắc muốn xóa bản ghi này?')) {
      await onDelete(id);
    }
  };

  // Reset bộ lọc về mặc định
  const handleResetFilters = () => {
    updateFilters({
      category: undefined,
      date_from: undefined,
      date_to: undefined,
      sort: 'newest',
      page: 1,
    });
  };

  // Tính toán chỉ số phân trang
  const startItem = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.pageSize + 1;
  const endItem = Math.min(pagination.page * pagination.pageSize, pagination.total);

  return (
    <div className="space-y-6">
      {/* 1. THANH BỘ LỌC & CÔNG CỤ */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Nhóm Filter controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Lọc danh mục */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Danh mục:</span>
              <select
                value={filters.category || ''}
                onChange={(e) => updateFilters({ category: e.target.value || undefined, page: 1 })}
                className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-900 transition-all focus:border-primary-500 focus:bg-white focus:outline-hidden dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Sắp xếp */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                <ArrowUpDown className="h-3.5 w-3.5" />
                Sắp xếp:
              </span>
              <select
                value={filters.sort || 'newest'}
                onChange={(e) =>
                  updateFilters({
                    sort: e.target.value as ChatbotEvaluationFilters['sort'],
                    page: 1,
                  })
                }
                className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-900 transition-all focus:border-primary-500 focus:bg-white focus:outline-hidden dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Lọc khoảng thời gian */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400 flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Từ:
              </span>
              <input
                type="date"
                value={filters.date_from || ''}
                onChange={(e) => updateFilters({ date_from: e.target.value || undefined, page: 1 })}
                className="rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-900 transition-all focus:border-primary-500 focus:bg-white focus:outline-hidden dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
              <span className="text-xs font-bold text-gray-500 dark:text-gray-400">Đến:</span>
              <input
                type="date"
                value={filters.date_to || ''}
                onChange={(e) => updateFilters({ date_to: e.target.value || undefined, page: 1 })}
                className="rounded-xl border border-gray-200 bg-gray-50 px-2.5 py-1.5 text-xs font-semibold text-gray-900 transition-all focus:border-primary-500 focus:bg-white focus:outline-hidden dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          {/* Nhóm Actions: Reset + Export */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs font-bold text-gray-600 transition-all hover:bg-gray-50 hover:text-gray-900 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 dark:hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Làm mới
            </button>

            <button
              type="button"
              onClick={() => onExport(filters)}
              disabled={exporting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white shadow-xs shadow-primary-600/30 transition-all hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {exporting ? (
                <>
                  <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  <span>Đang xuất CSV...</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span>Xuất CSV</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* 2. BẢNG DỮ LIỆU LỊCH SỬ */}
      <div className="rounded-2xl border border-gray-200 bg-white shadow-xs dark:border-gray-800 dark:bg-gray-900 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-200 bg-gray-50/80 text-gray-600 dark:border-gray-800 dark:bg-gray-800/60 dark:text-gray-400 font-bold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">STT</th>
                <th className="py-3 px-4">Câu hỏi</th>
                <th className="py-3 px-4">Danh mục</th>
                <th className="py-3 px-4">Nguồn</th>
                <th className="py-3 px-4 text-center">BLEU</th>
                <th className="py-3 px-4 text-center">ROUGE-L F1</th>
                <th className="py-3 px-4 text-center">BERTScore F1</th>
                <th className="py-3 px-4">Thời gian</th>
                <th className="py-3 px-4 text-center">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {loadingList ? (
                // Skeleton loading rows
                Array.from({ length: 5 }).map((_, idx) => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4"><div className="h-4 w-6 rounded bg-gray-200 dark:bg-gray-800" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-48 rounded bg-gray-200 dark:bg-gray-800" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-16 rounded bg-gray-200 dark:bg-gray-800" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-14 rounded bg-gray-200 dark:bg-gray-800" /></td>
                    <td className="py-4 px-4"><div className="mx-auto h-4 w-12 rounded bg-gray-200 dark:bg-gray-800" /></td>
                    <td className="py-4 px-4"><div className="mx-auto h-4 w-12 rounded bg-gray-200 dark:bg-gray-800" /></td>
                    <td className="py-4 px-4"><div className="mx-auto h-4 w-12 rounded bg-gray-200 dark:bg-gray-800" /></td>
                    <td className="py-4 px-4"><div className="h-4 w-24 rounded bg-gray-200 dark:bg-gray-800" /></td>
                    <td className="py-4 px-4"><div className="mx-auto h-4 w-12 rounded bg-gray-200 dark:bg-gray-800" /></td>
                  </tr>
                ))
              ) : evaluations.length === 0 ? (
                // Empty state
                <tr>
                  <td colSpan={9} className="py-16 text-center">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gray-100 dark:bg-gray-800">
                      <History className="h-7 w-7 text-gray-400" />
                    </div>
                    <div className="mt-4 text-sm font-bold text-gray-900 dark:text-white">
                      Chưa có lịch sử đánh giá
                    </div>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Hãy thực hiện đánh giá câu hỏi đơn lẻ hoặc tải lên file CSV để xem kết quả tại đây.
                    </p>
                  </td>
                </tr>
              ) : (
                // Dữ liệu thực tế
                evaluations.map((item, index) => {
                  const seqNum = (pagination.page - 1) * pagination.pageSize + index + 1;
                  return (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-gray-50/70 dark:hover:bg-gray-800/40"
                    >
                      <td className="py-3.5 px-4 font-semibold text-gray-400">{seqNum}</td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <div
                          className="line-clamp-2 text-xs font-medium text-gray-900 dark:text-white"
                          title={item.question || item.reference_answer}
                        >
                          {item.question || <span className="text-gray-400 italic">Không có tiêu đề câu hỏi</span>}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-block rounded-md bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700 dark:bg-gray-800 dark:text-gray-300">
                          {item.category || 'general'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {item.source_type === 'batch_test' ? (
                          <span className="inline-block rounded-full bg-purple-50 px-2 py-0.5 text-[10px] font-bold text-purple-600 dark:bg-purple-950/30 dark:text-purple-400">
                            Batch CSV
                          </span>
                        ) : (
                          <span className="inline-block rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-600 dark:bg-blue-950/30 dark:text-blue-400">
                            Thủ công
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-blue-600 dark:text-blue-400">
                        {formatPercent(item.bleu_score)}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-purple-600 dark:text-purple-400">
                        {formatPercent(item.rouge_l_f1)}
                      </td>
                      <td className="py-3.5 px-4 text-center font-bold text-emerald-600 dark:text-emerald-400">
                        {formatPercent(item.bertscore_f1)}
                      </td>
                      <td className="py-3.5 px-4 text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {dayjs(item.created_at).format('DD/MM/YYYY HH:mm')}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedRecord(item)}
                            className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-gray-100 hover:text-primary-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-primary-400"
                            title="Xem chi tiết điểm số"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            className="rounded-lg p-1.5 text-gray-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-gray-400 dark:hover:bg-rose-950/30 dark:hover:text-rose-400"
                            title="Xóa bản ghi"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 3. THANH PHÂN TRANG */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-gray-100 p-4 dark:border-gray-800">
          <div className="text-xs text-gray-500 dark:text-gray-400">
            Hiển thị <span className="font-bold text-gray-900 dark:text-white">{startItem}</span> -{' '}
            <span className="font-bold text-gray-900 dark:text-white">{endItem}</span> trong tổng số{' '}
            <span className="font-bold text-gray-900 dark:text-white">{pagination.total}</span> kết quả
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1 || loadingList}
              onClick={() => updateFilters({ page: pagination.page - 1 })}
              className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 shadow-xs hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Trang trước
            </button>
            <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">
              {pagination.page} / {pagination.totalPages || 1}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || loadingList}
              onClick={() => updateFilters({ page: pagination.page + 1 })}
              className="rounded-xl border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 shadow-xs hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-800 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
            >
              Trang sau
            </button>
          </div>
        </div>
      </div>

      {/* 4. MODAL XEM CHI TIẾT ĐÁNH GIÁ (RENDER QUA PORTAL) */}
      {selectedRecord &&
        (() => {
          const meta = getMetadata(selectedRecord);
          return createPortal(
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Backdrop */}
              <div
                className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
                onClick={() => setSelectedRecord(null)}
              />

              {/* Modal Dialog */}
              <div className="relative w-full max-w-3xl rounded-2xl bg-white shadow-2xl dark:bg-gray-900 max-h-[90vh] flex flex-col overflow-hidden">
                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-100 p-5 dark:border-gray-800">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
                      <Eye className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-gray-900 dark:text-white">
                        Chi tiết đánh giá câu trả lời
                      </h3>
                      <div className="text-[11px] text-gray-400">
                        ID: {selectedRecord.id} • {dayjs(selectedRecord.created_at).format('DD/MM/YYYY HH:mm:ss')}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedRecord(null)}
                    className="rounded-xl p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Body (Scrollable) */}
                <div className="overflow-y-auto p-6 space-y-6">
                  {/* Cảnh báo (nếu có từ evaluation_metadata) */}
                  {meta.warnings.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                        <div>
                          <div className="font-bold">Cảnh báo trong quá trình chấm điểm:</div>
                          <ul className="list-inside list-disc mt-1 space-y-0.5">
                            {meta.warnings.map((w, i) => (
                              <li key={i}>{w}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Khối Văn bản: Câu hỏi, Reference, Candidate */}
                  <div className="space-y-3 rounded-2xl bg-gray-50/70 p-4 dark:bg-gray-800/40 border border-gray-100 dark:border-gray-800">
                    {selectedRecord.question && (
                      <div>
                        <div className="text-[11px] font-bold text-gray-500 uppercase flex items-center gap-1">
                          <HelpCircle className="h-3.5 w-3.5 text-gray-400" />
                          Câu hỏi:
                        </div>
                        <div className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                          {selectedRecord.question}
                        </div>
                      </div>
                    )}

                    <div className="border-t border-gray-200/60 pt-3 dark:border-gray-700/60">
                      <div className="text-[11px] font-bold text-emerald-600 uppercase flex items-center gap-1 dark:text-emerald-400">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Câu trả lời chuẩn (Reference):
                      </div>
                      <div className="mt-1 text-xs text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                        {selectedRecord.reference_answer}
                      </div>
                    </div>

                    <div className="border-t border-gray-200/60 pt-3 dark:border-gray-700/60">
                      <div className="text-[11px] font-bold text-primary-600 uppercase flex items-center gap-1 dark:text-primary-400">
                        <MessageSquare className="h-3.5 w-3.5" />
                        Câu trả lời của Chatbot (Candidate):
                      </div>
                      <div className="mt-1 text-xs text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap">
                        {selectedRecord.candidate_answer}
                      </div>
                    </div>
                  </div>

                  {/* Khối Điểm số chi tiết: 3 Cột BLEU, ROUGE, BERTScore */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Cột 1: BLEU */}
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
                        <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                          <MessageSquare className="h-3.5 w-3.5 text-blue-500" />
                          BLEU Score
                        </span>
                        <span className="text-xs font-extrabold text-blue-600 dark:text-blue-400">
                          {formatPercent(selectedRecord.bleu_score)}
                        </span>
                      </div>
                      <div className="mt-3 space-y-1.5 text-xs">
                        <div className="flex justify-between text-gray-500">
                          <span>BLEU-1:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.bleu_1)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>BLEU-2:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.bleu_2)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>BLEU-3:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.bleu_3)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>BLEU-4:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.bleu_4)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Cột 2: ROUGE */}
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
                        <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                          <AlignLeft className="h-3.5 w-3.5 text-purple-500" />
                          ROUGE Scores
                        </span>
                        <span className="text-xs font-extrabold text-purple-600 dark:text-purple-400">
                          L: {formatPercent(selectedRecord.rouge_l_f1)}
                        </span>
                      </div>
                      <div className="mt-3 space-y-1.5 text-xs">
                        <div className="flex justify-between text-gray-500">
                          <span>ROUGE-1 F1:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.rouge_1_f1)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>ROUGE-2 F1:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.rouge_2_f1)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>ROUGE-L P:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.rouge_l_precision)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>ROUGE-L R:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.rouge_l_recall)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Cột 3: BERTScore */}
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                      <div className="flex items-center justify-between border-b border-gray-100 pb-2 dark:border-gray-800">
                        <span className="text-xs font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                          <BrainCircuit className="h-3.5 w-3.5 text-emerald-500" />
                          BERTScore
                        </span>
                        <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                          F1: {formatPercent(selectedRecord.bertscore_f1)}
                        </span>
                      </div>
                      <div className="mt-3 space-y-1.5 text-xs">
                        <div className="flex justify-between text-gray-500">
                          <span>Precision:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.bertscore_precision)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>Recall:</span>
                          <span className="font-semibold text-gray-900 dark:text-white">{formatPercent(selectedRecord.bertscore_recall)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>F1 Score:</span>
                          <span className="font-semibold text-emerald-600 dark:text-emerald-400 font-bold">{formatPercent(selectedRecord.bertscore_f1)}</span>
                        </div>
                        <div className="flex justify-between text-gray-500">
                          <span>Cắt ngắn (Trunc):</span>
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {meta.bertscore_truncated ? 'Có' : 'Không'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Khối Phân tách từ vựng Tokens (từ evaluation_metadata) */}
                  {(meta.reference_tokens.length > 0 || meta.candidate_tokens.length > 0) && (
                    <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-xs dark:border-gray-800 dark:bg-gray-900 text-xs space-y-3">
                      <div className="font-bold text-gray-900 dark:text-white flex items-center gap-1.5">
                        <FileText className="h-4 w-4 text-gray-400" />
                        Phân tách từ vựng tiếng Việt (Underthesea)
                      </div>

                      {meta.reference_tokens.length > 0 && (
                        <div>
                          <div className="text-[11px] text-gray-500 mb-1">
                            Tokens chuẩn ({meta.reference_tokens.length}):
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {meta.reference_tokens.map((tok, i) => (
                              <span
                                key={i}
                                className="rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                              >
                                {tok}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {meta.candidate_tokens.length > 0 && (
                        <div>
                          <div className="text-[11px] text-gray-500 mb-1">
                            Tokens Chatbot ({meta.candidate_tokens.length}):
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {meta.candidate_tokens.map((tok, i) => (
                              <span
                                key={i}
                                className="rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/30 dark:text-blue-300"
                              >
                                {tok}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Footer */}
                <div className="border-t border-gray-100 p-4 text-right dark:border-gray-800">
                  <button
                    type="button"
                    onClick={() => setSelectedRecord(null)}
                    className="rounded-xl bg-gray-100 px-4 py-2 text-xs font-bold text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>,
            document.body
          );
        })()}
    </div>
  );
}

export default HistoryTab;
