import { useState, useEffect, useCallback, useRef } from 'react';
import { toast } from 'react-hot-toast';
import * as chatbotEvaluationApi from '@/api/chatbotEvaluation.api';
import type {
  ChatbotEvaluationRecord,
  ChatbotEvaluationStatsResponse,
  ChatbotEvaluationFilters,
  ChatbotEvaluationStatsFilters,
  EvaluateSinglePayload,
  EvaluateBatchPayload,
} from '@/types';
import type { EvaluateSingleResult, EvaluateBatchResult } from '@/api/chatbotEvaluation.api';

/**
 * Custom Hook trung tâm điều phối toàn bộ state và actions của module Đánh giá Chatbot AI.
 * Đảm bảo:
 * - Không phụ thuộc React Query (sử dụng React 19 useState + useCallback + useEffect).
 * - Chống race-condition và memory leak khi unmount qua isMountedRef.
 * - Ổn định dependency tránh vòng lặp vô hạn (infinite loop) khi lọc dữ liệu.
 */
export const useChatbotEvaluation = () => {
  // === 1. State danh sách lịch sử & phân trang ===
  const [evaluations, setEvaluations] = useState<ChatbotEvaluationRecord[]>([]);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    pageSize: 20,
    totalPages: 1,
  });
  const [filters, setFilters] = useState<ChatbotEvaluationFilters>({
    page: 1,
    page_size: 20,
    sort: 'newest',
  });

  // === 2. State thống kê Dashboard ===
  const [stats, setStats] = useState<ChatbotEvaluationStatsResponse | null>(null);
  const [statsFilters, setStatsFilters] = useState<ChatbotEvaluationStatsFilters>({});

  // === 3. Loading states độc lập ===
  const [loadingList, setLoadingList] = useState(false);
  const [loadingStats, setLoadingStats] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [evaluatingBatch, setEvaluatingBatch] = useState(false);
  const [exporting, setExporting] = useState(false);

  // === 4. Kết quả đánh giá gần nhất (hiển thị trực tiếp lên UI sau khi chấm) ===
  const [lastResult, setLastResult] = useState<EvaluateSingleResult | null>(null);
  const [lastBatchResult, setLastBatchResult] = useState<EvaluateBatchResult | null>(null);

  // === 5. Quản lý vòng đời & chống Race Condition ===
  const isMountedRef = useRef(true);
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const statsFiltersRef = useRef(statsFilters);
  statsFiltersRef.current = statsFilters;

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // === ACTIONS ===

  /**
   * 1. Lấy danh sách lịch sử đánh giá
   */
  const fetchEvaluations = useCallback(
    async (customFilters?: ChatbotEvaluationFilters) => {
      const targetFilters = { ...filtersRef.current, ...(customFilters || {}) };
      setLoadingList(true);

      try {
        const res = await chatbotEvaluationApi.getEvaluations(targetFilters);
        if (isMountedRef.current) {
          setEvaluations(res.items || []);
          setPagination(res.pagination || { total: 0, page: 1, pageSize: 20, totalPages: 1 });
        }
      } catch (err: unknown) {
        if (isMountedRef.current) {
          const errMsg =
            err && typeof err === 'object' && 'message' in err
              ? String((err as { message: unknown }).message)
              : 'Không thể tải danh sách đánh giá';
          toast.error(errMsg);
        }
      } finally {
        if (isMountedRef.current) {
          setLoadingList(false);
        }
      }
    },
    []
  );

  /**
   * 2. Lấy số liệu thống kê Dashboard (KPIs + phân nhóm theo Category)
   */
  const fetchStats = useCallback(
    async (customFilters?: ChatbotEvaluationStatsFilters) => {
      const targetFilters = { ...statsFiltersRef.current, ...(customFilters || {}) };
      setLoadingStats(true);

      try {
        const res = await chatbotEvaluationApi.getStats(targetFilters);
        if (isMountedRef.current) {
          setStats(res);
        }
      } catch (err: unknown) {
        if (isMountedRef.current) {
          const errMsg =
            err && typeof err === 'object' && 'message' in err
              ? String((err as { message: unknown }).message)
              : 'Không thể tải số liệu thống kê';
          toast.error(errMsg);
        }
      } finally {
        if (isMountedRef.current) {
          setLoadingStats(false);
        }
      }
    },
    []
  );

  /**
   * 3. Thực hiện đánh giá đơn lẻ 1 câu hỏi
   */
  const evaluateSingle = useCallback(
    async (payload: EvaluateSinglePayload): Promise<EvaluateSingleResult> => {
      setEvaluating(true);
      try {
        const result = await chatbotEvaluationApi.evaluateSingle(payload);
        if (isMountedRef.current) {
          setLastResult(result);
          // Tự động chèn bản ghi mới vào đầu danh sách lịch sử hiển thị
          setEvaluations((prev) => [result.record, ...prev]);
          setPagination((prev) => ({ ...prev, total: prev.total + 1 }));
          toast.success('Đánh giá câu trả lời thành công!');
        }
        return result;
      } catch (err: unknown) {
        if (isMountedRef.current) {
          const errMsg =
            err && typeof err === 'object' && 'message' in err
              ? String((err as { message: unknown }).message)
              : 'Đánh giá câu trả lời thất bại';
          toast.error(errMsg);
        }
        throw err;
      } finally {
        if (isMountedRef.current) {
          setEvaluating(false);
        }
      }
    },
    []
  );

  /**
   * 4. Thực hiện đánh giá hàng loạt (Batch Evaluation)
   */
  const evaluateBatch = useCallback(
    async (payload: EvaluateBatchPayload): Promise<EvaluateBatchResult> => {
      setEvaluatingBatch(true);
      try {
        const result = await chatbotEvaluationApi.evaluateBatch(payload);
        if (isMountedRef.current) {
          setLastBatchResult(result);
          toast.success(
            `Hoàn tất đánh giá hàng loạt: ${result.success_count}/${result.total} câu thành công`
          );
          // Tải lại danh sách lịch sử và thống kê sau khi hoàn tất batch
          fetchEvaluations();
          fetchStats();
        }
        return result;
      } catch (err: unknown) {
        if (isMountedRef.current) {
          const errMsg =
            err && typeof err === 'object' && 'message' in err
              ? String((err as { message: unknown }).message)
              : 'Đánh giá hàng loạt thất bại';
          toast.error(errMsg);
        }
        throw err;
      } finally {
        if (isMountedRef.current) {
          setEvaluatingBatch(false);
        }
      }
    },
    [fetchEvaluations, fetchStats]
  );

  /**
   * 5. Xóa một bản ghi đánh giá (Optimistic UI Update)
   */
  const deleteEvaluation = useCallback(
    async (id: string) => {
      try {
        await chatbotEvaluationApi.deleteEvaluation(id);
        if (isMountedRef.current) {
          // Xóa ngay lập tức khỏi state để tăng trải nghiệm người dùng
          setEvaluations((prev) => prev.filter((item) => item.id !== id));
          setPagination((prev) => ({
            ...prev,
            total: Math.max(0, prev.total - 1),
          }));
          toast.success('Đã xóa bản ghi đánh giá');
          // Làm mới số liệu thống kê sau khi xóa
          fetchStats();
        }
      } catch (err: unknown) {
        if (isMountedRef.current) {
          const errMsg =
            err && typeof err === 'object' && 'message' in err
              ? String((err as { message: unknown }).message)
              : 'Xóa bản ghi thất bại';
          toast.error(errMsg);
        }
        throw err;
      }
    },
    [fetchStats]
  );

  /**
   * 6. Xuất báo cáo CSV
   */
  const exportCsv = useCallback(
    async (customFilters?: ChatbotEvaluationStatsFilters) => {
      setExporting(true);
      try {
        const appliedFilters = customFilters || statsFiltersRef.current;
        await chatbotEvaluationApi.exportEvaluations(appliedFilters);
        if (isMountedRef.current) {
          toast.success('Đã tải xuống file CSV thành công');
        }
      } catch (err: unknown) {
        if (isMountedRef.current) {
          const errMsg =
            err && typeof err === 'object' && 'message' in err
              ? String((err as { message: unknown }).message)
              : 'Xuất báo cáo thất bại';
          toast.error(errMsg);
        }
      } finally {
        if (isMountedRef.current) {
          setExporting(false);
        }
      }
    },
    []
  );

  // === 7. Auto-fetch danh sách lịch sử mỗi khi filters thay đổi ===
  const filtersString = JSON.stringify(filters);
  useEffect(() => {
    fetchEvaluations(filters);
  }, [filtersString, fetchEvaluations]);

  // === 8. Auto-fetch thống kê Dashboard khi statsFilters thay đổi ===
  const statsFiltersString = JSON.stringify(statsFilters);
  useEffect(() => {
    fetchStats(statsFilters);
  }, [statsFiltersString, fetchStats]);

  return {
    // State
    evaluations,
    pagination,
    filters,
    stats,
    statsFilters,
    loadingList,
    loadingStats,
    evaluating,
    evaluatingBatch,
    exporting,
    lastResult,
    lastBatchResult,

    // Actions
    fetchEvaluations,
    fetchStats,
    evaluateSingle,
    evaluateBatch,
    deleteEvaluation,
    exportCsv,
    setFilters,
    setStatsFilters,
  };
};

export default useChatbotEvaluation;
