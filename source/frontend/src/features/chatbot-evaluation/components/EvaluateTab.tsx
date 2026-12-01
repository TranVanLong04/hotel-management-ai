import { useState } from 'react';
import {
  Sparkles,
  FileSpreadsheet,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  FileText,
  BrainCircuit,
  AlignLeft,
  MessageSquare,
  HelpCircle,
  Tag,
  ChevronDown,
} from 'lucide-react';
import type { EvaluateSinglePayload, EvaluateBatchPayload } from '@/types';
import type { EvaluateSingleResult, EvaluateBatchResult } from '@/api/chatbotEvaluation.api';
import { BatchEvaluationPanel } from './BatchEvaluationPanel';

interface EvaluateTabProps {
  evaluating: boolean;
  lastResult: EvaluateSingleResult | null;
  onEvaluateSingle: (payload: EvaluateSinglePayload) => Promise<EvaluateSingleResult>;
  evaluatingBatch?: boolean;
  lastBatchResult?: EvaluateBatchResult | null;
  onEvaluateBatch?: (payload: EvaluateBatchPayload) => Promise<EvaluateBatchResult>;
}

const CATEGORY_OPTIONS = [
  { value: 'general', label: 'Chung / Tổng quan' },
  { value: 'room_pricing', label: 'Giá phòng & Đặt phòng' },
  { value: 'checkin_checkout', label: 'Nhận / Trả phòng' },
  { value: 'services', label: 'Dịch vụ & Tiện ích' },
  { value: 'dining', label: 'Nhà hàng & Ẩm thực' },
  { value: 'policy', label: 'Chính sách & Quy định' },
  { value: 'location', label: 'Vị trí & Di chuyển' },
];

/**
 * Định dạng điểm số float thành chuỗi phần trăm trực quan (vd: 0.8250 -> 82.5%)
 */
const formatScorePercent = (val?: number): string => {
  if (val === undefined || val === null || isNaN(val)) return '0.0%';
  return `${(val * 100).toFixed(1)}%`;
};

/**
 * Định dạng điểm số float hệ 4 chữ số thập phân (vd: 0.8250)
 */
const formatScoreDecimal = (val?: number): string => {
  if (val === undefined || val === null || isNaN(val)) return '0.0000';
  return val.toFixed(4);
};

export function EvaluateTab({
  evaluating,
  lastResult,
  onEvaluateSingle,
  evaluatingBatch = false,
  lastBatchResult = null,
  onEvaluateBatch,
}: EvaluateTabProps) {
  // Quản lý sub-tabs: Đánh giá đơn lẻ vs Đánh giá hàng loạt (CSV)
  const [subTab, setSubTab] = useState<'single' | 'batch'>('single');

  // Form data cho đánh giá đơn lẻ
  const [formData, setFormData] = useState({
    question: '',
    reference: '',
    candidate: '',
    category: 'general',
  });

  // State hỗ trợ ẩn kết quả khi người dùng chọn "Đánh giá câu hỏi khác"
  const [dismissedResult, setDismissedResult] = useState(false);

  const displayResult = !dismissedResult ? lastResult : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.reference.trim() || !formData.candidate.trim() || evaluating) return;

    setDismissedResult(false);
    await onEvaluateSingle({
      question: formData.question.trim() || undefined,
      reference: formData.reference.trim(),
      candidate: formData.candidate.trim(),
      category: formData.category,
      source_type: 'manual',
    });
  };

  const handleReset = () => {
    setFormData({
      question: '',
      reference: '',
      candidate: '',
      category: 'general',
    });
    setDismissedResult(true);
  };

  return (
    <div className="space-y-6">
      {/* 1. Sub-tabs chuyển đổi giữa Chấm đơn lẻ và Batch CSV */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-3 dark:border-gray-800">
        <button
          type="button"
          onClick={() => setSubTab('single')}
          className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
            subTab === 'single'
              ? 'bg-primary-600 text-white shadow-xs shadow-primary-600/20'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          Đánh giá đơn lẻ
        </button>

        <button
          type="button"
          onClick={() => setSubTab('batch')}
          className={`flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-bold transition-all ${
            subTab === 'batch'
              ? 'bg-primary-600 text-white shadow-xs shadow-primary-600/20'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white'
          }`}
        >
          <FileSpreadsheet className="h-4 w-4" />
          Đánh giá hàng loạt (CSV)
        </button>
      </div>

      {/* 2. Nội dung theo Sub-tab */}
      {subTab === 'batch' ? (
        <BatchEvaluationPanel
          evaluatingBatch={evaluatingBatch}
          lastBatchResult={lastBatchResult}
          onEvaluateBatch={onEvaluateBatch || (async () => ({} as EvaluateBatchResult))}
        />
      ) : (
        /* Chế độ 1: Đánh giá đơn lẻ (Grid 2 cột) */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* CỘT TRÁI: FORM NHẬP LIỆU */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
                  <Sparkles className="h-4 w-4" />
                </span>
                <h3 className="text-base font-bold text-gray-900 dark:text-white">
                  Thông tin câu hỏi & Trả lời
                </h3>
              </div>
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1.5 text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                title="Làm mới form nhập"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Làm mới
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Câu hỏi của khách hàng (Optional) */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-300">
                  <HelpCircle className="h-3.5 w-3.5 text-gray-400" />
                  Câu hỏi của khách hàng <span className="font-normal text-gray-400">(Tùy chọn)</span>
                </label>
                <textarea
                  rows={3}
                  value={formData.question}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  placeholder="Ví dụ: Khách sạn có phục vụ bữa sáng miễn phí không và vào khung giờ nào?"
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm text-gray-900 transition-all placeholder:text-gray-400 focus:border-primary-500 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary-500/20 dark:border-gray-800 dark:bg-gray-800/40 dark:text-white dark:focus:border-primary-500 dark:focus:bg-gray-900"
                />
              </div>

              {/* Câu trả lời chuẩn - Reference (Required) */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  Câu trả lời chuẩn (Reference / Ground Truth) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.reference}
                  onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                  placeholder="Nhập câu trả lời mẫu chính xác tuyệt đối do khách sạn ban hành..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm text-gray-900 transition-all placeholder:text-gray-400 focus:border-primary-500 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary-500/20 dark:border-gray-800 dark:bg-gray-800/40 dark:text-white dark:focus:border-primary-500 dark:focus:bg-gray-900"
                />
              </div>

              {/* Câu trả lời của Chatbot - Candidate (Required) */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-300">
                  <MessageSquare className="h-3.5 w-3.5 text-primary-500" />
                  Câu trả lời của Chatbot (Candidate / Generated) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  value={formData.candidate}
                  onChange={(e) => setFormData({ ...formData, candidate: e.target.value })}
                  placeholder="Nhập câu trả lời thực tế mà Chatbot AI đã phản hồi cho khách..."
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 p-3 text-sm text-gray-900 transition-all placeholder:text-gray-400 focus:border-primary-500 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary-500/20 dark:border-gray-800 dark:bg-gray-800/40 dark:text-white dark:focus:border-primary-500 dark:focus:bg-gray-900"
                />
              </div>

              {/* Danh mục */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-300">
                  <Tag className="h-3.5 w-3.5 text-gray-400" />
                  Danh mục nghiệp vụ
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3 py-2.5 text-sm text-gray-900 transition-all focus:border-primary-500 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-primary-500/20 dark:border-gray-800 dark:bg-gray-800/40 dark:text-white dark:focus:border-primary-500 dark:focus:bg-gray-900"
                >
                  {CATEGORY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Nút Submit */}
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={
                    evaluating || !formData.reference.trim() || !formData.candidate.trim()
                  }
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary-600 px-5 py-3 text-sm font-bold text-white shadow-xs shadow-primary-600/30 transition-all hover:bg-primary-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {evaluating ? (
                    <>
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                      <span>Đang tính toán BLEU, ROUGE & BERTScore...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" />
                      <span>Bắt đầu đánh giá khoa học</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* CỘT PHẢI: KẾT QUẢ ĐÁNH GIÁ (RESULT CARDS) */}
          <div className="space-y-4">
            {!displayResult ? (
              /* Trạng thái chưa có kết quả */
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 p-8 text-center dark:border-gray-800 dark:bg-gray-900/40">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-xs dark:bg-gray-800">
                  <BrainCircuit className="h-7 w-7 text-gray-400" />
                </div>
                <h4 className="mt-4 text-sm font-bold text-gray-900 dark:text-white">
                  Chưa có kết quả đánh giá
                </h4>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400 max-w-xs">
                  Điền câu trả lời chuẩn (Reference) và câu trả lời của Chatbot (Candidate) rồi bấm "Bắt đầu đánh giá" để xem phân tích chi tiết.
                </p>
              </div>
            ) : (
              /* Đã có kết quả: Hiển thị bộ 3 Metric Cards + Tokens + Cảnh báo */
              <div className="space-y-4">
                {/* 1. Cảnh báo (nếu có warnings từ NLP Service) */}
                {displayResult.evaluation.warnings && displayResult.evaluation.warnings.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-300">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600 dark:text-amber-400" />
                      <div className="space-y-1 text-xs">
                        <div className="font-bold">Lưu ý trong quá trình đánh giá:</div>
                        <ul className="list-inside list-disc space-y-0.5 text-amber-700 dark:text-amber-400">
                          {displayResult.evaluation.warnings.map((warn, idx) => (
                            <li key={idx}>{warn}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Thẻ BLEU Score */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                        <MessageSquare className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-bold text-gray-900 dark:text-white">
                        BLEU Score (Sentence-BLEU)
                      </span>
                    </div>
                    <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-extrabold text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                      Điểm tổng: {formatScorePercent(displayResult.evaluation.bleu.score)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                    <div className="rounded-xl bg-gray-50 p-2.5 dark:bg-gray-800/50">
                      <div className="text-[10px] font-bold text-gray-500 uppercase">BLEU-1</div>
                      <div className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                        {formatScorePercent(displayResult.evaluation.bleu.bleu_1)}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {formatScoreDecimal(displayResult.evaluation.bleu.bleu_1)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-2.5 dark:bg-gray-800/50">
                      <div className="text-[10px] font-bold text-gray-500 uppercase">BLEU-2</div>
                      <div className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                        {formatScorePercent(displayResult.evaluation.bleu.bleu_2)}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {formatScoreDecimal(displayResult.evaluation.bleu.bleu_2)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-2.5 dark:bg-gray-800/50">
                      <div className="text-[10px] font-bold text-gray-500 uppercase">BLEU-3</div>
                      <div className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                        {formatScorePercent(displayResult.evaluation.bleu.bleu_3)}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {formatScoreDecimal(displayResult.evaluation.bleu.bleu_3)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-2.5 dark:bg-gray-800/50">
                      <div className="text-[10px] font-bold text-gray-500 uppercase">BLEU-4</div>
                      <div className="mt-1 text-sm font-black text-gray-900 dark:text-white">
                        {formatScorePercent(displayResult.evaluation.bleu.bleu_4)}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {formatScoreDecimal(displayResult.evaluation.bleu.bleu_4)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 3. Thẻ ROUGE Scores */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                        <AlignLeft className="h-4 w-4" />
                      </span>
                      <span className="text-sm font-bold text-gray-900 dark:text-white">
                        ROUGE Scores (Recall-Oriented)
                      </span>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-extrabold text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400">
                      ROUGE-L F1: {formatScorePercent(displayResult.evaluation.rouge.rouge_l.f1)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {/* ROUGE-1 */}
                    <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-3 text-center dark:border-gray-800 dark:bg-gray-800/40">
                      <div className="text-xs font-bold text-gray-700 dark:text-gray-300">ROUGE-1</div>
                      <div className="mt-2 space-y-1 text-left text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-gray-400">P:</span>
                          <span className="font-semibold">{formatScorePercent(displayResult.evaluation.rouge.rouge_1.precision)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">R:</span>
                          <span className="font-semibold">{formatScorePercent(displayResult.evaluation.rouge.rouge_1.recall)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold border-t border-gray-200 pt-1 dark:border-gray-700">
                          <span>F1:</span>
                          <span>{formatScorePercent(displayResult.evaluation.rouge.rouge_1.f1)}</span>
                        </div>
                      </div>
                    </div>

                    {/* ROUGE-2 */}
                    <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-3 text-center dark:border-gray-800 dark:bg-gray-800/40">
                      <div className="text-xs font-bold text-gray-700 dark:text-gray-300">ROUGE-2</div>
                      <div className="mt-2 space-y-1 text-left text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-gray-400">P:</span>
                          <span className="font-semibold">{formatScorePercent(displayResult.evaluation.rouge.rouge_2.precision)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">R:</span>
                          <span className="font-semibold">{formatScorePercent(displayResult.evaluation.rouge.rouge_2.recall)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold border-t border-gray-200 pt-1 dark:border-gray-700">
                          <span>F1:</span>
                          <span>{formatScorePercent(displayResult.evaluation.rouge.rouge_2.f1)}</span>
                        </div>
                      </div>
                    </div>

                    {/* ROUGE-L */}
                    <div className="rounded-xl border border-gray-100 bg-gray-50/50 p-3 text-center dark:border-gray-800 dark:bg-gray-800/40">
                      <div className="text-xs font-bold text-gray-700 dark:text-gray-300">ROUGE-L</div>
                      <div className="mt-2 space-y-1 text-left text-[11px]">
                        <div className="flex justify-between">
                          <span className="text-gray-400">P:</span>
                          <span className="font-semibold">{formatScorePercent(displayResult.evaluation.rouge.rouge_l.precision)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-400">R:</span>
                          <span className="font-semibold">{formatScorePercent(displayResult.evaluation.rouge.rouge_l.recall)}</span>
                        </div>
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold border-t border-gray-200 pt-1 dark:border-gray-700">
                          <span>F1:</span>
                          <span>{formatScorePercent(displayResult.evaluation.rouge.rouge_l.f1)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. Thẻ BERTScore */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
                    <div className="flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                        <BrainCircuit className="h-4 w-4" />
                      </span>
                      <div>
                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                          BERTScore (Semantic Similarity)
                        </span>
                        <div className="text-[10px] text-gray-400">
                          Model: {displayResult.evaluation.bertscore.model || 'bert-base-multilingual-cased'}
                        </div>
                      </div>
                    </div>
                    <span className="rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-extrabold text-purple-600 dark:bg-purple-900/20 dark:text-purple-400">
                      F1: {formatScorePercent(displayResult.evaluation.bertscore.f1)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                    <div className="rounded-xl bg-gray-50 p-2.5 dark:bg-gray-800/50">
                      <div className="text-[10px] font-bold text-gray-500 uppercase">Precision</div>
                      <div className="mt-1 text-sm font-black text-purple-600 dark:text-purple-400">
                        {formatScorePercent(displayResult.evaluation.bertscore.precision)}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {formatScoreDecimal(displayResult.evaluation.bertscore.precision)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-2.5 dark:bg-gray-800/50">
                      <div className="text-[10px] font-bold text-gray-500 uppercase">Recall</div>
                      <div className="mt-1 text-sm font-black text-purple-600 dark:text-purple-400">
                        {formatScorePercent(displayResult.evaluation.bertscore.recall)}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {formatScoreDecimal(displayResult.evaluation.bertscore.recall)}
                      </div>
                    </div>
                    <div className="rounded-xl bg-gray-50 p-2.5 dark:bg-gray-800/50">
                      <div className="text-[10px] font-bold text-gray-500 uppercase">F1-Score</div>
                      <div className="mt-1 text-sm font-black text-purple-600 dark:text-purple-400">
                        {formatScorePercent(displayResult.evaluation.bertscore.f1)}
                      </div>
                      <div className="text-[10px] text-gray-400">
                        {formatScoreDecimal(displayResult.evaluation.bertscore.f1)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* 5. Phân tách từ vựng Tokens (Collapsible) */}
                {displayResult.evaluation.tokens && (
                  <details className="group rounded-2xl border border-gray-200 bg-white p-4 shadow-xs dark:border-gray-800 dark:bg-gray-900">
                    <summary className="flex cursor-pointer items-center justify-between text-xs font-bold text-gray-700 select-none dark:text-gray-300">
                      <span className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-gray-400" />
                        Phân tách từ vựng (Underthesea Tokens)
                      </span>
                      <ChevronDown className="h-4 w-4 text-gray-400 transition-transform group-open:rotate-180" />
                    </summary>

                    <div className="mt-4 space-y-3 pt-3 border-t border-gray-100 dark:border-gray-800 text-xs">
                      <div>
                        <div className="font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                          Tokens chuẩn (Reference): {displayResult.evaluation.tokens.reference_tokens?.length || 0} từ
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {displayResult.evaluation.tokens.reference_tokens?.map((tok, i) => (
                            <span
                              key={i}
                              className="rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                            >
                              {tok}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                          Tokens Chatbot (Candidate): {displayResult.evaluation.tokens.candidate_tokens?.length || 0} từ
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {displayResult.evaluation.tokens.candidate_tokens?.map((tok, i) => (
                            <span
                              key={i}
                              className="rounded-md bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700 dark:bg-blue-950/30 dark:text-blue-300"
                            >
                              {tok}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </details>
                )}

                {/* 6. Nút Đánh giá câu hỏi khác */}
                <div className="pt-2 text-right">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-xs font-bold text-gray-700 shadow-xs hover:bg-gray-50 hover:text-gray-900 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800 dark:hover:text-white"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Đánh giá câu hỏi khác
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default EvaluateTab;
