import { useState } from 'react';
import { BarChart3, Bot, History, Sparkles } from 'lucide-react';
import { useChatbotEvaluation } from '../hooks/useChatbotEvaluation';
import { DashboardTab } from '../components/DashboardTab';
import { EvaluateTab } from '../components/EvaluateTab';
import { HistoryTab } from '../components/HistoryTab';

type EvaluationTab = 'dashboard' | 'evaluate' | 'history';

/**
 * Trang Đánh giá Chatbot AI (Admin Layout)
 * Cung cấp 3 phân hệ chức năng:
 * - Dashboard: Tổng quan các chỉ số BLEU, ROUGE, BERTScore và biểu đồ trực quan
 * - Đánh giá câu hỏi: Giao diện chấm điểm thủ công hoặc theo batch
 * - Lịch sử: Danh sách các lượt đánh giá, bộ lọc và xuất file CSV
 */
export function ChatbotEvaluationPage() {
  const [activeTab, setActiveTab] = useState<EvaluationTab>('dashboard');

  // Khởi tạo hook quản lý dữ liệu trung tâm
  const {
    evaluations,
    pagination,
    filters,
    stats,
    loadingList,
    loadingStats,
    evaluating,
    evaluatingBatch,
    exporting,
    lastResult,
    lastBatchResult,
    fetchStats,
    evaluateSingle,
    evaluateBatch,
    deleteEvaluation,
    exportCsv,
    setFilters,
  } = useChatbotEvaluation();

  return (
    <div className="space-y-6">
      {/* 1. Header trang quản trị */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-600/10 text-primary-600 dark:bg-primary-400/10 dark:text-primary-400">
              <Bot className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Đánh giá Chatbot AI
            </h1>
          </div>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Hệ thống đánh giá khoa học chất lượng câu trả lời Chatbot đa chiều bằng BLEU (trùng khớp từ ngữ), ROUGE (bao quát nội dung) và BERTScore (tương đồng ngữ nghĩa).
          </p>
        </div>

        {/* 2. Thanh Tabs chuyển đổi module */}
        <div className="flex items-center rounded-xl border border-gray-200 bg-white p-1 shadow-xs dark:border-gray-800 dark:bg-gray-900">
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'dashboard'
                ? 'bg-primary-600 text-white shadow-xs shadow-primary-600/20'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
            }`}
          >
            <BarChart3 className="h-4 w-4" />
            Dashboard
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('evaluate')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'evaluate'
                ? 'bg-primary-600 text-white shadow-xs shadow-primary-600/20'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
            }`}
          >
            <Sparkles className="h-4 w-4" />
            Đánh giá câu hỏi
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('history')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-bold transition-all ${
              activeTab === 'history'
                ? 'bg-primary-600 text-white shadow-xs shadow-primary-600/20'
                : 'text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white'
            }`}
          >
            <History className="h-4 w-4" />
            Lịch sử
          </button>
        </div>
      </div>

      {/* 3. Vùng nội dung Tab chính */}
      <div className="min-w-0">
        {activeTab === 'dashboard' && (
          <DashboardTab
            stats={stats}
            loading={loadingStats}
            onRefresh={fetchStats}
            onExport={exportCsv}
            exporting={exporting}
          />
        )}

        {activeTab === 'evaluate' && (
          <EvaluateTab
            evaluating={evaluating}
            lastResult={lastResult}
            onEvaluateSingle={evaluateSingle}
            evaluatingBatch={evaluatingBatch}
            lastBatchResult={lastBatchResult}
            onEvaluateBatch={evaluateBatch}
          />
        )}

        {activeTab === 'history' && (
          <HistoryTab
            evaluations={evaluations}
            pagination={pagination}
            filters={filters}
            loadingList={loadingList}
            exporting={exporting}
            onFilterChange={setFilters}
            onDelete={deleteEvaluation}
            onExport={exportCsv}
          />
        )}
      </div>
    </div>
  );
}

export default ChatbotEvaluationPage;
