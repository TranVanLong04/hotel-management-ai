import { useState, useRef } from 'react';
import { toast } from 'react-hot-toast';
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Sparkles,
  RotateCcw,
  FileText,
  AlertCircle,
} from 'lucide-react';
import type { EvaluateBatchItem, EvaluateBatchPayload } from '@/types';
import type { EvaluateBatchResult } from '@/api/chatbotEvaluation.api';

interface BatchEvaluationPanelProps {
  evaluatingBatch: boolean;
  lastBatchResult: EvaluateBatchResult | null;
  onEvaluateBatch: (payload: EvaluateBatchPayload) => Promise<EvaluateBatchResult>;
}

/**
 * Trình phân tích cú pháp CSV thuần (hỗ trợ dấu nháy kép, dấu phẩy trong chuỗi và xuống dòng)
 */
function parseCSV(text: string): string[][] {
  const result: string[][] = [];
  let row: string[] = [];
  let inQuotes = false;
  let currentToken = '';

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentToken += '"';
        i++; // Bỏ qua dấu nháy kép escape
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      row.push(currentToken.trim());
      currentToken = '';
    } else if ((char === '\r' || char === '\n') && !inQuotes) {
      if (char === '\r' && nextChar === '\n') {
        i++;
      }
      row.push(currentToken.trim());
      currentToken = '';
      if (row.length > 1 || (row.length === 1 && row[0] !== '')) {
        result.push(row);
      }
      row = [];
    } else {
      currentToken += char;
    }
  }

  if (currentToken.length > 0 || row.length > 0) {
    row.push(currentToken.trim());
    if (row.length > 1 || (row.length === 1 && row[0] !== '')) {
      result.push(row);
    }
  }

  return result;
}

export function BatchEvaluationPanel({
  evaluatingBatch,
  lastBatchResult,
  onEvaluateBatch,
}: BatchEvaluationPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string>('');
  const [validItems, setValidItems] = useState<EvaluateBatchItem[]>([]);
  const [invalidCount, setInvalidCount] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dismissResult, setDismissResult] = useState<boolean>(false);

  const displayBatchResult = !dismissResult ? lastBatchResult : null;

  // 1. Tải tệp CSV mẫu chuẩn
  const handleDownloadTemplate = () => {
    const csvContent =
      '\uFEFF' +
      'question,reference,candidate,category\n' +
      '"Khách sạn có phục vụ bữa sáng miễn phí không?","Khách sạn phục vụ buffet sáng miễn phí từ 06:30 đến 10:00 tại nhà hàng tầng 1.","Chúng tôi có tiệc buffet sáng miễn phí cho khách lưu trú từ 6h30 đến 10h tại nhà hàng tầng 1.","dining"\n' +
      '"Giờ nhận phòng và trả phòng tiêu chuẩn là mấy giờ?","Giờ nhận phòng tiêu chuẩn là 14:00 và trả phòng là 12:00 trưa.","Khách có thể nhận phòng lúc 14:00 và trả phòng trước 12:00 trưa hàng ngày.","checkin_checkout"\n' +
      '"Khách sạn có bể bơi 4 mùa không?","Khách sạn có bể bơi vô cực nước ấm 4 mùa tại tầng thượng mở cửa từ 06:00 đến 22:00.","Có bể bơi tại tầng thượng mở từ sáng đến tối.","services"';

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'mau_danh_gia_chatbot_ai.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('Đã tải xuống file CSV mẫu');
  };

  // 2. Xử lý đọc file CSV
  const processFile = (file: File) => {
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Vui lòng chỉ tải lên tệp định dạng .csv');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const text = e.target?.result as string;
        if (!text || !text.trim()) {
          toast.error('Tệp CSV rỗng');
          return;
        }

        const rows = parseCSV(text);
        if (rows.length < 2) {
          toast.error('Tệp CSV cần có ít nhất 1 dòng tiêu đề và 1 dòng dữ liệu');
          return;
        }

        const headers = rows[0].map((h) => h.toLowerCase().trim());
        const qIdx = headers.indexOf('question');
        const refIdx = headers.findIndex((h) => h === 'reference' || h === 'reference_answer');
        const candIdx = headers.findIndex((h) => h === 'candidate' || h === 'candidate_answer');
        const catIdx = headers.indexOf('category');

        if (refIdx === -1 || candIdx === -1) {
          toast.error('Tệp CSV thiếu cột bắt buộc: "reference" hoặc "candidate"');
          return;
        }

        const dataRows = rows.slice(1);
        if (dataRows.length > 100) {
          toast.error('Tệp vượt quá 100 dòng (giới hạn tối đa của hệ thống là 100 câu/lượt)');
          return;
        }

        const valid: EvaluateBatchItem[] = [];
        let invalid = 0;

        for (const row of dataRows) {
          const ref = row[refIdx]?.trim();
          const cand = row[candIdx]?.trim();
          const q = qIdx !== -1 ? row[qIdx]?.trim() : undefined;
          const cat = catIdx !== -1 && row[catIdx]?.trim() ? row[catIdx].trim() : 'general';

          if (ref && cand) {
            valid.push({
              question: q || undefined,
              reference: ref,
              candidate: cand,
              category: cat,
            });
          } else {
            invalid++;
          }
        }

        if (valid.length === 0) {
          toast.error('Không tìm thấy dòng dữ liệu nào hợp lệ (cần đủ reference và candidate)');
          return;
        }

        setFileName(file.name);
        setValidItems(valid);
        setInvalidCount(invalid);
        setDismissResult(true);
        toast.success(`Đã tải thành công ${valid.length} câu hỏi từ tệp CSV`);
      } catch (err) {
        toast.error('Lỗi phân tích cú pháp tệp CSV. Vui lòng kiểm tra định dạng tệp.');
      }
    };

    reader.readAsText(file, 'utf-8');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  // 3. Tiến hành đánh giá
  const handleSubmitBatch = async () => {
    if (validItems.length === 0 || evaluatingBatch) return;
    setDismissResult(false);
    await onEvaluateBatch({
      items: validItems,
      source_type: 'batch_test',
    });
  };

  const handleReset = () => {
    setFileName('');
    setValidItems([]);
    setInvalidCount(0);
    setDismissResult(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* KHỐI 1: TẢI FILE CSV & HƯỚNG DẪN */}
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4 dark:border-gray-800">
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-primary-600 dark:text-primary-400" />
              Đánh giá chất lượng hàng loạt qua file CSV
            </h3>
            <p className="mt-0.5 text-xs text-gray-500 dark:text-gray-400">
              Tải lên tệp CSV chứa danh sách câu hỏi và câu trả lời để chấm điểm đồng thời (Tối đa 100 câu/lượt).
            </p>
          </div>

          <button
            type="button"
            onClick={handleDownloadTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-2 text-xs font-bold text-gray-700 transition-all hover:bg-gray-100 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700"
          >
            <Download className="h-3.5 w-3.5" />
            Tải file CSV mẫu
          </button>
        </div>

        {/* Khu vực Dropzone */}
        <div className="mt-5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="hidden"
            id="batch-csv-upload"
          />

          <label
            htmlFor="batch-csv-upload"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-primary-500 bg-primary-50/50 dark:border-primary-400 dark:bg-primary-950/20'
                : 'border-gray-300 bg-gray-50/50 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800/30 dark:hover:bg-gray-800/50'
            }`}
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 dark:bg-primary-900/30 dark:text-primary-400">
              <UploadCloud className="h-6 w-6" />
            </div>
            <div className="mt-3 text-sm font-bold text-gray-900 dark:text-white">
              {fileName ? fileName : 'Nhấn để chọn file CSV hoặc kéo thả vào đây'}
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
              Định dạng yêu cầu: Các cột <code className="font-semibold text-primary-600 dark:text-primary-400">question</code>, <code className="font-semibold text-primary-600 dark:text-primary-400">reference</code>, <code className="font-semibold text-primary-600 dark:text-primary-400">candidate</code>, <code className="font-semibold text-primary-600 dark:text-primary-400">category</code>
            </p>
          </label>
        </div>

        {/* Thống kê sơ bộ sau khi đọc file */}
        {validItems.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-800/50">
            <div className="flex items-center gap-4 text-xs">
              <span className="flex items-center gap-1.5 font-bold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                {validItems.length} câu hỏi hợp lệ
              </span>
              {invalidCount > 0 && (
                <span className="flex items-center gap-1.5 font-bold text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-4 w-4" />
                  {invalidCount} dòng bị bỏ qua (thiếu reference/candidate)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="flex items-center gap-1 text-xs font-semibold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Chọn file khác
              </button>
              <button
                type="button"
                onClick={handleSubmitBatch}
                disabled={evaluatingBatch}
                className="flex items-center gap-2 rounded-xl bg-primary-600 px-4 py-2 text-xs font-bold text-white shadow-xs shadow-primary-600/30 transition-all hover:bg-primary-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {evaluatingBatch ? (
                  <>
                    <div className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    <span>Đang đánh giá hàng loạt ({validItems.length} câu)...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Tiến hành đánh giá hàng loạt</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* KHỐI 2: PREVIEW 5 DÒNG ĐẦU TIÊN */}
      {validItems.length > 0 && !displayBatchResult && (
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
            <h4 className="text-xs font-bold text-gray-900 dark:text-white uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="h-4 w-4 text-gray-400" />
              Xem trước 5 câu hỏi đầu tiên
            </h4>
            <span className="text-xs text-gray-400">Hiển thị 5 / {validItems.length} dòng</span>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800/60 dark:text-gray-400 font-bold">
                <tr>
                  <th className="py-2.5 px-3 rounded-l-lg">STT</th>
                  <th className="py-2.5 px-3">Câu hỏi</th>
                  <th className="py-2.5 px-3">Câu trả lời chuẩn (Reference)</th>
                  <th className="py-2.5 px-3">Câu trả lời Chatbot (Candidate)</th>
                  <th className="py-2.5 px-3 rounded-r-lg">Danh mục</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {validItems.slice(0, 5).map((item, idx) => (
                  <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                    <td className="py-2.5 px-3 font-semibold text-gray-400">{idx + 1}</td>
                    <td className="py-2.5 px-3 max-w-xs truncate text-gray-900 dark:text-white">
                      {item.question || <span className="text-gray-400 italic">Không có</span>}
                    </td>
                    <td className="py-2.5 px-3 max-w-xs truncate text-gray-600 dark:text-gray-300">
                      {item.reference}
                    </td>
                    <td className="py-2.5 px-3 max-w-xs truncate text-gray-600 dark:text-gray-300">
                      {item.candidate}
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="rounded-md bg-gray-100 px-2 py-0.5 text-[10px] font-bold text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                        {item.category || 'general'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* KHỐI 3: KẾT QUẢ ĐÁNH GIÁ BATCH */}
      {displayBatchResult && (
        <div className="space-y-4">
          {/* 3 Thẻ KPI tổng kết */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs dark:border-gray-800 dark:bg-gray-900">
              <div className="text-xs font-bold text-gray-500">Tổng số câu hỏi</div>
              <div className="mt-2 text-2xl font-black text-gray-900 dark:text-white">
                {displayBatchResult.total}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-xs dark:border-emerald-900/30 dark:bg-emerald-950/20">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" />
                Thành công
              </div>
              <div className="mt-2 text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {displayBatchResult.success_count}
              </div>
            </div>

            <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-5 shadow-xs dark:border-rose-900/30 dark:bg-rose-950/20">
              <div className="text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                <XCircle className="h-4 w-4" />
                Thất bại
              </div>
              <div className="mt-2 text-2xl font-black text-rose-600 dark:text-rose-400">
                {displayBatchResult.failed_count}
              </div>
            </div>
          </div>

          {/* Bảng kết quả chi tiết từng câu */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 dark:border-gray-800">
              <h4 className="text-sm font-bold text-gray-900 dark:text-white">
                Danh sách kết quả chi tiết
              </h4>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary-600 hover:text-primary-700 dark:text-primary-400"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Đánh giá tệp khác
              </button>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-50 text-gray-600 dark:bg-gray-800/60 dark:text-gray-400 font-bold">
                  <tr>
                    <th className="py-2.5 px-3 rounded-l-lg">STT</th>
                    <th className="py-2.5 px-3">Câu hỏi</th>
                    <th className="py-2.5 px-3">Trạng thái</th>
                    <th className="py-2.5 px-3 text-center">BLEU Score</th>
                    <th className="py-2.5 px-3 text-center">ROUGE-L F1</th>
                    <th className="py-2.5 px-3 text-center">BERTScore F1</th>
                    <th className="py-2.5 px-3 rounded-r-lg">Ghi chú / Lỗi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {displayBatchResult.results.map((res, i) => (
                    <tr key={i} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30">
                      <td className="py-2.5 px-3 font-semibold text-gray-400">{res.index || i + 1}</td>
                      <td className="py-2.5 px-3 max-w-xs truncate text-gray-900 dark:text-white">
                        {res.evaluation?.question || res.record?.question || <span className="text-gray-400 italic">Không có</span>}
                      </td>
                      <td className="py-2.5 px-3">
                        {res.success ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400">
                            <CheckCircle2 className="h-3 w-3" /> Thành công
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:bg-rose-950/30 dark:text-rose-400">
                            <XCircle className="h-3 w-3" /> Thất bại
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-blue-600 dark:text-blue-400">
                        {res.evaluation?.bleu
                          ? `${(res.evaluation.bleu.score * 100).toFixed(1)}%`
                          : res.record?.bleu_score !== undefined
                          ? `${(Number(res.record.bleu_score) * 100).toFixed(1)}%`
                          : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-emerald-600 dark:text-emerald-400">
                        {res.evaluation?.rouge?.rouge_l
                          ? `${(res.evaluation.rouge.rouge_l.f1 * 100).toFixed(1)}%`
                          : res.record?.rouge_l_f1 !== undefined
                          ? `${(Number(res.record.rouge_l_f1) * 100).toFixed(1)}%`
                          : '-'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-bold text-purple-600 dark:text-purple-400">
                        {res.evaluation?.bertscore
                          ? `${(res.evaluation.bertscore.f1 * 100).toFixed(1)}%`
                          : res.record?.bertscore_f1 !== undefined
                          ? `${(Number(res.record.bertscore_f1) * 100).toFixed(1)}%`
                          : '-'}
                      </td>
                      <td className="py-2.5 px-3 max-w-xs truncate">
                        {res.error ? (
                          <span className="text-rose-500 font-medium flex items-center gap-1" title={res.error}>
                            <AlertCircle className="h-3 w-3 shrink-0" />
                            {res.error}
                          </span>
                        ) : res.evaluation?.warnings && res.evaluation.warnings.length > 0 ? (
                          <span className="text-amber-500 font-medium" title={res.evaluation.warnings.join('; ')}>
                            {res.evaluation.warnings[0]}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default BatchEvaluationPanel;
