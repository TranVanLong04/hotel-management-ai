import { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import {
  FileText,
  MessageSquare,
  AlignLeft,
  BrainCircuit,
  BarChart3,
  Calendar,
  Filter,
  RefreshCw,
  Download,
  AlertCircle,
} from 'lucide-react';
import type { ChatbotEvaluationStatsResponse, ChatbotEvaluationStatsFilters } from '@/types';

interface DashboardTabProps {
  stats: ChatbotEvaluationStatsResponse | null;
  loading: boolean;
  onRefresh: (filters?: ChatbotEvaluationStatsFilters) => void;
  onExport: (filters?: ChatbotEvaluationStatsFilters) => void;
  exporting?: boolean;
}

export function DashboardTab({
  stats,
  loading,
  onRefresh,
  onExport,
  exporting = false,
}: DashboardTabProps) {
  const [dateFilter, setDateFilter] = useState<'all' | '7d' | '30d'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sourceTypeFilter, setSourceTypeFilter] = useState<string>('all');

  // Xử lý bộ lọc thời gian
  const handleDateFilterChange = (filter: 'all' | '7d' | '30d') => {
    setDateFilter(filter);
    let dateFrom: string | undefined = undefined;
    const now = new Date();

    if (filter === '7d') {
      dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    } else if (filter === '30d') {
      dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    }

    onRefresh({
      date_from: dateFrom,
      category: categoryFilter === 'all' ? undefined : categoryFilter,
      source_type: sourceTypeFilter === 'all' ? undefined : (sourceTypeFilter as any),
    });
  };

  const handleCategoryChange = (cat: string) => {
    setCategoryFilter(cat);
    let dateFrom: string | undefined = undefined;
    const now = new Date();
    if (dateFilter === '7d') {
      dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    } else if (dateFilter === '30d') {
      dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    }

    onRefresh({
      date_from: dateFrom,
      category: cat === 'all' ? undefined : cat,
      source_type: sourceTypeFilter === 'all' ? undefined : (sourceTypeFilter as any),
    });
  };

  const handleSourceTypeChange = (st: string) => {
    setSourceTypeFilter(st);
    let dateFrom: string | undefined = undefined;
    const now = new Date();
    if (dateFilter === '7d') {
      dateFrom = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    } else if (dateFilter === '30d') {
      dateFrom = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    }

    onRefresh({
      date_from: dateFrom,
      category: categoryFilter === 'all' ? undefined : categoryFilter,
      source_type: st === 'all' ? undefined : (st as any),
    });
  };

  const overview = stats?.overview;
  const byCategory = stats?.byCategory || [];

  // Dữ liệu cho Biểu đồ so sánh đơn các chỉ số NLP tổng hợp (Bar Chart)
  const metricsComparisonData = useMemo(() => {
    if (!overview || overview.total_evaluations === 0) return [];
    return [
      { name: 'BLEU-1', score: Number(overview.avg_bleu_1) || 0, group: 'BLEU' },
      { name: 'BLEU-2', score: Number(overview.avg_bleu_2) || 0, group: 'BLEU' },
      { name: 'BLEU-3', score: Number(overview.avg_bleu_3) || 0, group: 'BLEU' },
      { name: 'BLEU-4 (Tổng)', score: Number(overview.avg_bleu_4) || 0, group: 'BLEU' },
      { name: 'ROUGE-1 F1', score: Number(overview.avg_rouge_1_f1) || 0, group: 'ROUGE' },
      { name: 'ROUGE-2 F1', score: Number(overview.avg_rouge_2_f1) || 0, group: 'ROUGE' },
      { name: 'ROUGE-L F1', score: Number(overview.avg_rouge_l_f1) || 0, group: 'ROUGE' },
      { name: 'BERTScore P', score: Number(overview.avg_bertscore_precision) || 0, group: 'BERTScore' },
      { name: 'BERTScore R', score: Number(overview.avg_bertscore_recall) || 0, group: 'BERTScore' },
      { name: 'BERTScore F1', score: Number(overview.avg_bertscore_f1) || 0, group: 'BERTScore' },
    ];
  }, [overview]);

  // Màu sắc theo nhóm chỉ số
  const getBarColor = (group: string) => {
    switch (group) {
      case 'BLEU':
        return '#3b82f6'; // Xanh dương
      case 'ROUGE':
        return '#8b5cf6'; // Tím
      case 'BERTScore':
        return '#10b981'; // Emerald
      default:
        return '#6b7280';
    }
  };

  return (
    <div className="space-y-6">
      {/* Thanh bộ lọc & Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Bộ lọc thời gian */}
          <div className="flex items-center rounded-lg border border-gray-200 bg-gray-50 p-1 dark:border-gray-700 dark:bg-gray-800">
            <Calendar className="mr-1.5 ml-1 h-3.5 w-3.5 text-gray-500" />
            <button
              type="button"
              onClick={() => handleDateFilterChange('all')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                dateFilter === 'all'
                  ? 'bg-primary-600 text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-300'
              }`}
            >
              Tất cả
            </button>
            <button
              type="button"
              onClick={() => handleDateFilterChange('7d')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                dateFilter === '7d'
                  ? 'bg-primary-600 text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-300'
              }`}
            >
              7 ngày
            </button>
            <button
              type="button"
              onClick={() => handleDateFilterChange('30d')}
              className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                dateFilter === '30d'
                  ? 'bg-primary-600 text-white shadow-xs'
                  : 'text-gray-600 hover:text-gray-900 dark:text-gray-300'
              }`}
            >
              30 ngày
            </button>
          </div>

          {/* Bộ lọc Danh mục */}
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-gray-400" />
            <select
              value={categoryFilter}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">Tất cả danh mục</option>
              <option value="general">Thông tin chung (General)</option>
              <option value="room_pricing">Phòng & Giá phòng</option>
              <option value="booking">Đặt phòng & Thanh toán</option>
              <option value="checkin">Check-in & Check-out</option>
              <option value="services">Dịch vụ & Tiện ích</option>
              <option value="travel">Du lịch & Bản đồ địa phương</option>
            </select>
          </div>

          {/* Bộ lọc Nguồn đánh giá */}
          <div className="flex items-center gap-1.5">
            <select
              value={sourceTypeFilter}
              onChange={(e) => handleSourceTypeChange(e.target.value)}
              className="rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-800 focus:outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
            >
              <option value="all">Tất cả nguồn</option>
              <option value="manual">Đánh giá thủ công</option>
              <option value="history">Hội thoại thực tế</option>
              <option value="batch_test">Kiểm thử hàng loạt</option>
            </select>
          </div>
        </div>

        {/* Nút Refresh & Export CSV */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onRefresh()}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 transition hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Làm mới
          </button>
          <button
            type="button"
            onClick={() => onExport()}
            disabled={exporting}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 disabled:opacity-50"
          >
            <Download className={`h-3.5 w-3.5 ${exporting ? 'animate-bounce' : ''}`} />
            {exporting ? 'Đang xuất...' : 'Xuất CSV'}
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && !overview ? (
        <div className="flex h-64 items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-gray-500 dark:text-gray-400">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary-600 border-t-transparent" />
            <span className="text-sm font-medium">Đang tính toán các chỉ số đánh giá Chatbot...</span>
          </div>
        </div>
      ) : overview ? (
        <>
          {/* 1. KPI Cards (4 Thẻ hàng đầu) */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Card 1: Tổng số đánh giá */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
                  Tổng lượt đánh giá
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  <FileText className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-mono text-3xl font-extrabold text-gray-900 dark:text-white">
                {overview.total_evaluations}
              </p>
              <p className="mt-1 text-[11px] text-gray-500">Mẫu câu hỏi đã được kiểm định</p>
            </div>

            {/* Card 2: BLEU Score TB */}
            <div className="rounded-2xl border border-blue-200/80 bg-blue-50/40 p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-blue-900/40 dark:bg-blue-950/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400">
                  BLEU Score TB
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                  <MessageSquare className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-mono text-3xl font-extrabold text-blue-700 dark:text-blue-300">
                {Number(overview.avg_bleu).toFixed(4)}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-blue-600 dark:text-blue-400">
                <span className="rounded bg-blue-100/80 px-1.5 py-0.5 font-mono text-[10px] font-bold dark:bg-blue-900/50">
                  Min: {Number(overview.min_bleu_score).toFixed(4)}
                </span>
                <span className="rounded bg-blue-100/80 px-1.5 py-0.5 font-mono text-[10px] font-bold dark:bg-blue-900/50">
                  Max: {Number(overview.max_bleu_score).toFixed(4)}
                </span>
              </div>
            </div>

            {/* Card 3: ROUGE-L F1 TB */}
            <div className="rounded-2xl border border-purple-200/80 bg-purple-50/40 p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-purple-900/40 dark:bg-purple-950/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
                  ROUGE-L F1 TB
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                  <AlignLeft className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-mono text-3xl font-extrabold text-purple-700 dark:text-purple-300">
                {Number(overview.avg_rouge_l_f1).toFixed(4)}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-purple-600 dark:text-purple-400">
                <span className="rounded bg-purple-100/80 px-1.5 py-0.5 font-mono text-[10px] font-bold dark:bg-purple-900/50">
                  ROUGE-1: {Number(overview.avg_rouge_1_f1).toFixed(4)}
                </span>
                <span className="rounded bg-purple-100/80 px-1.5 py-0.5 font-mono text-[10px] font-bold dark:bg-purple-900/50">
                  ROUGE-2: {Number(overview.avg_rouge_2_f1).toFixed(4)}
                </span>
              </div>
            </div>

            {/* Card 4: BERTScore F1 TB */}
            <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 p-5 shadow-xs transition-shadow hover:shadow-sm dark:border-emerald-900/40 dark:bg-emerald-950/20">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                  BERTScore F1 TB
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                  <BrainCircuit className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-mono text-3xl font-extrabold text-emerald-700 dark:text-emerald-300">
                {Number(overview.avg_bertscore_f1).toFixed(4)}
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
                <span className="rounded bg-emerald-100/80 px-1.5 py-0.5 font-mono text-[10px] font-bold dark:bg-emerald-900/50">
                  P: {Number(overview.avg_bertscore_precision).toFixed(4)}
                </span>
                <span className="rounded bg-emerald-100/80 px-1.5 py-0.5 font-mono text-[10px] font-bold dark:bg-emerald-900/50">
                  R: {Number(overview.avg_bertscore_recall).toFixed(4)}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Visual Charts Grid (2 Biểu đồ) */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Chart 1: So sánh toàn diện 10 chỉ số NLP (Bar Chart) */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary-600" />
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                    Phân rã các chỉ số đánh giá trung bình
                  </h4>
                </div>
                <div className="flex items-center gap-2 text-[10px] font-bold">
                  <span className="flex items-center gap-1 text-blue-600">
                    <span className="h-2 w-2 rounded-full bg-blue-500" /> BLEU
                  </span>
                  <span className="flex items-center gap-1 text-purple-600">
                    <span className="h-2 w-2 rounded-full bg-purple-500" /> ROUGE
                  </span>
                  <span className="flex items-center gap-1 text-emerald-600">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" /> BERTScore
                  </span>
                </div>
              </div>

              <div className="mt-4 h-72 w-full">
                {metricsComparisonData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={metricsComparisonData}
                      margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 10 }}
                        angle={-30}
                        textAnchor="end"
                        interval={0}
                      />
                      <YAxis domain={[0, 1]} tick={{ fontSize: 10 }} tickCount={6} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1f2937',
                          borderRadius: '0.75rem',
                          border: 'none',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                        formatter={(val: any) => [Number(val).toFixed(4), 'Điểm số']}
                      />
                      <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                        {metricsComparisonData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getBarColor(entry.group)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-gray-400">
                    <AlertCircle className="h-8 w-8 text-gray-300" />
                    <span className="mt-2 text-xs">Chưa có đủ dữ liệu để vẽ biểu đồ</span>
                  </div>
                )}
              </div>
            </div>

            {/* Chart 2: Biểu đồ phân nhóm theo danh mục câu hỏi (Grouped Bar Chart) */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
              <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-emerald-600" />
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                    Hiệu năng câu trả lời theo Danh mục chủ đề
                  </h4>
                </div>
                <span className="text-[11px] text-gray-400">Thang điểm 0 - 1</span>
              </div>

              <div className="mt-4 h-72 w-full">
                {byCategory.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={byCategory}
                      margin={{ top: 10, right: 10, left: -20, bottom: 25 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.15} />
                      <XAxis
                        dataKey="category"
                        tick={{ fontSize: 10 }}
                        angle={-25}
                        textAnchor="end"
                        interval={0}
                      />
                      <YAxis domain={[0, 1]} tick={{ fontSize: 10 }} tickCount={6} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1f2937',
                          borderRadius: '0.75rem',
                          border: 'none',
                          color: '#fff',
                          fontSize: '12px',
                        }}
                        formatter={(val: any) => [Number(val).toFixed(4), '']}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                      <Bar dataKey="avg_bleu" name="BLEU-4" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                      <Bar
                        dataKey="avg_rouge_l_f1"
                        name="ROUGE-L"
                        fill="#8b5cf6"
                        radius={[4, 4, 0, 0]}
                      />
                      <Bar
                        dataKey="avg_bertscore_f1"
                        name="BERTScore F1"
                        fill="#10b981"
                        radius={[4, 4, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center text-gray-400">
                    <AlertCircle className="h-8 w-8 text-gray-300" />
                    <span className="mt-2 text-xs">Chưa có dữ liệu thống kê theo danh mục</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Empty State */
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-xs dark:border-gray-800 dark:bg-gray-900">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-50 text-gray-400 dark:bg-gray-800">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h3 className="mt-4 text-base font-bold text-gray-900 dark:text-white">
            Chưa có dữ liệu thống kê đánh giá
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Hãy thực hiện đánh giá câu trả lời ở tab "Đánh giá câu hỏi" để hệ thống tổng hợp và phân tích biểu đồ tại đây.
          </p>
        </div>
      )}
    </div>
  );
}

export default DashboardTab;
