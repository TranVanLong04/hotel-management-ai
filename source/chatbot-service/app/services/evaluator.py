"""Module Service tính toán các chỉ số đánh giá Chatbot: BLEU, ROUGE, BERTScore.

Đặc tả khoa học & kỹ thuật:
1. Tokenization tiếng Việt đồng nhất (Fair Comparison):
   - Cả BLEU và ROUGE đều sử dụng chung một văn bản đã được phân tách từ bằng `underthesea`
     với tham số `format="text"` (ví dụ: "khách_sạn sang_trọng", "dịch_vụ đưa_đón").
   - Nhờ đó, cả `sacrebleu` và `rouge-score` đều phân tách từ theo khoảng trắng (whitespace)
     trên các từ ghép đã nối gạch dưới, đảm bảo tính công bằng và chính xác cho n-gram tiếng Việt.
2. BLEU Score (Sentence-level BLEU):
   - Điểm BLEU-n (n = 1..4) được tính toán chuẩn khoa học bằng hàm `sacrebleu.sentence_bleu`
     với `max_ngram_order = n`, bao gồm cả Brevity Penalty (BP) và trung bình nhân có trọng số
     (geometric mean), chứ không lấy raw n-gram precision đơn thuần.
   - Smoothing method: 'exp' (Lin & Och, 2004) để xử lý các câu trả lời ngắn mà không bị điểm 0.
   - Điểm BLEU tổng thể mặc định là BLEU-4 cumulative (thang điểm 0.0000 - 1.0000).
3. ROUGE Score:
   - Sử dụng `rouge_score.rouge_scorer` với metrics ROUGE-1, ROUGE-2, ROUGE-L.
   - Cung cấp đầy đủ Precision, Recall, F1-Measure (thang điểm 0.0000 - 1.0000).
4. BERTScore (Multilingual Semantic Similarity):
   - Sử dụng mô hình `bert-base-multilingual-cased` của HuggingFace.
   - Model được nạp và lưu trữ dạng Singleton Thread-Safe qua `threading.Lock` trong Lifespan.
   - Kiểm tra độ dài văn bản: Cảnh báo và đánh dấu `"truncated": True` nếu văn bản vượt quá 400 từ
     (nguy cơ vượt ngưỡng ngữ cảnh tối đa 512 token của mô hình BERT).
5. Robustness & Warnings:
   - Phòng chống chia cho 0, xử lý văn bản rỗng, chuỗi chỉ chứa khoảng trắng.
   - Tập hợp danh sách `"warnings": [...]` để thông báo rõ ràng cho Admin trên Frontend.
"""

from typing import Any, Dict, List, Tuple
import os
import threading
import torch
from underthesea import word_tokenize
import sacrebleu
from sacrebleu.metrics import BLEU
from rouge_score import rouge_scorer
from app.core.logger import logger

# Thread lock và biến toàn cục lưu trữ singleton instance của BERTScorer
_MODEL_LOCK = threading.Lock()
_GLOBAL_BERT_SCORER = None
BERT_MODEL_NAME = "bert-base-multilingual-cased"
MAX_BERT_TOKENS = 512
SAFE_WORD_THRESHOLD = 400


def init_evaluation_models() -> bool:
    """Khởi tạo và preload mô hình BERTScore vào bộ nhớ lúc khởi động ứng dụng (FastAPI Lifespan).

    Đảm bảo thread-safe qua Lock và chỉ nạp đúng 1 lần duy nhất vào bộ nhớ RAM/VRAM.
    """
    global _GLOBAL_BERT_SCORER
    if _GLOBAL_BERT_SCORER is not None:
        logger.info("BERTScore model đã được khởi tạo trước đó (Singleton cached).")
        return True

    with _MODEL_LOCK:
        if _GLOBAL_BERT_SCORER is not None:
            return True

        try:
            logger.info(f"Đang khởi tạo BERTScorer với mô hình: {BERT_MODEL_NAME}...")
            from bert_score import BERTScorer

            # Tự động chọn thiết bị tính toán: GPU nếu có, ngược lại CPU
            device = "cuda" if torch.cuda.is_available() else "cpu"
            logger.info(f"BERTScore đang sử dụng thiết bị: {device}")

            try:
                scorer_instance = BERTScorer(
                    model_type=BERT_MODEL_NAME,
                    lang="vi",
                    rescale_with_baseline=False,
                    device=device,
                    max_length=MAX_BERT_TOKENS,
                )
            except TypeError:
                # Dự phòng trường hợp phiên bản bert-score không nhận tham số max_length trong constructor
                scorer_instance = BERTScorer(
                    model_type=BERT_MODEL_NAME,
                    lang="vi",
                    rescale_with_baseline=False,
                    device=device,
                )

            _GLOBAL_BERT_SCORER = scorer_instance
            logger.info("Khởi tạo mô hình BERTScore thành công.")
            return True
        except Exception as e:
            logger.error(f"Lỗi khi preload mô hình BERTScore ({BERT_MODEL_NAME}): {str(e)}")
            _GLOBAL_BERT_SCORER = None
            return False


def get_bert_scorer():
    """Lấy thể hiện Singleton Thread-Safe của BERTScorer.

    Nếu chưa được nạp qua Lifespan, tiến hành lazy-load an toàn.
    """
    global _GLOBAL_BERT_SCORER
    if _GLOBAL_BERT_SCORER is None:
        with _MODEL_LOCK:
            if _GLOBAL_BERT_SCORER is None:
                logger.warning("BERTScorer chưa được preload qua Lifespan. Tiến hành lazy-load...")
                init_evaluation_models()
    return _GLOBAL_BERT_SCORER


class ChatbotEvaluator:
    """Lớp điều phối tính toán điểm đánh giá khoa học và toàn diện cho câu trả lời Chatbot."""

    def __init__(self):
        # Khởi tạo ROUGE scorer (không dùng stemmer tiếng Anh)
        self.rouge_scorer = rouge_scorer.RougeScorer(
            ["rouge1", "rouge2", "rougeL"],
            use_stemmer=False,
        )

    def segment_vietnamese(self, text: str, warnings: List[str]) -> Tuple[str, List[str]]:
        """Tách từ tiếng Việt chuẩn hóa qua underthesea.

        Trả về:
        - formatted_text: Chuỗi từ ghép nối gạch dưới (vd: "khách_sạn sang_trọng")
        - raw_tokens: Danh sách từ đơn/từ ghép để hiển thị trực quan trên giao diện
        """
        cleaned = text.strip()
        if not cleaned:
            return "", []

        try:
            # Gộp từ ghép tiếng Việt (ví dụ: "khách sạn" -> "khách_sạn")
            formatted_text = word_tokenize(cleaned, format="text")
            raw_tokens = word_tokenize(cleaned)
            return formatted_text, raw_tokens
        except Exception as e:
            warn_msg = f"Lỗi phân tách từ underthesea: {e}. Đã chuyển sang phân tách theo khoảng trắng mặc định."
            logger.warning(warn_msg)
            warnings.append(warn_msg)
            tokens = cleaned.split()
            return " ".join(tokens), tokens

    def compute_bleu_n(
        self,
        reference_segmented: str,
        candidate_segmented: str,
        n: int,
    ) -> float:
        """Tính Cumulative BLEU-n score với Brevity Penalty và smoothing 'exp'."""
        if not reference_segmented.strip() or not candidate_segmented.strip():
            return 0.0

        try:
            bleu_metric = BLEU(
                max_ngram_order=n,
                smooth_method="exp",
                effective_order=True,
            )
            bleu_result = bleu_metric.corpus_score(
                hypotheses=[candidate_segmented],
                references=[[reference_segmented]],
            )
            return round(float(bleu_result.score) / 100.0, 4)
        except Exception as e:
            logger.error(f"Lỗi tính BLEU-{n}: {e}")
            return 0.0

    def compute_bleu(
        self,
        reference_segmented: str,
        candidate_segmented: str,
    ) -> Dict[str, Any]:
        """Tính Sentence BLEU tổng thể (trung bình 4 bậc BLEU 1..4) và chi tiết từng bậc."""
        if not reference_segmented.strip() or not candidate_segmented.strip():
            return {
                "score": 0.0,
                "bleu_1": 0.0,
                "bleu_2": 0.0,
                "bleu_3": 0.0,
                "bleu_4": 0.0,
                "type": "Sentence-BLEU-Average",
            }

        b1 = self.compute_bleu_n(reference_segmented, candidate_segmented, 1)
        b2 = self.compute_bleu_n(reference_segmented, candidate_segmented, 2)
        b3 = self.compute_bleu_n(reference_segmented, candidate_segmented, 3)
        b4 = self.compute_bleu_n(reference_segmented, candidate_segmented, 4)

        overall_score = round((b1 + b2 + b3 + b4) / 4.0, 4)

        return {
            "score": overall_score,
            "bleu_1": b1,
            "bleu_2": b2,
            "bleu_3": b3,
            "bleu_4": b4,
            "type": "Sentence-BLEU-Average",
        }

    def compute_rouge(
        self,
        reference_segmented: str,
        candidate_segmented: str,
    ) -> Dict[str, Any]:
        """Tính ROUGE-1, ROUGE-2, ROUGE-L (Precision, Recall, F1).

        Đầu vào là văn bản đã segment bằng underthesea để các từ ghép tiếng Việt được
        tính toán chuẩn xác như một đơn vị từ vựng độc lập.
        """
        empty_metric = {"precision": 0.0, "recall": 0.0, "f1": 0.0}
        if not reference_segmented.strip() or not candidate_segmented.strip():
            return {
                "rouge_1": empty_metric,
                "rouge_2": empty_metric,
                "rouge_l": empty_metric,
            }

        try:
            scores = self.rouge_scorer.score(reference_segmented, candidate_segmented)

            return {
                "rouge_1": {
                    "precision": round(float(scores["rouge1"].precision), 4),
                    "recall": round(float(scores["rouge1"].recall), 4),
                    "f1": round(float(scores["rouge1"].fmeasure), 4),
                },
                "rouge_2": {
                    "precision": round(float(scores["rouge2"].precision), 4),
                    "recall": round(float(scores["rouge2"].recall), 4),
                    "f1": round(float(scores["rouge2"].fmeasure), 4),
                },
                "rouge_l": {
                    "precision": round(float(scores["rougeL"].precision), 4),
                    "recall": round(float(scores["rougeL"].recall), 4),
                    "f1": round(float(scores["rougeL"].fmeasure), 4),
                },
            }
        except Exception as e:
            logger.error(f"Lỗi tính ROUGE: {e}")
            return {
                "rouge_1": empty_metric,
                "rouge_2": empty_metric,
                "rouge_l": empty_metric,
            }

    def compute_bertscore(
        self,
        reference: str,
        candidate: str,
        warnings: List[str],
    ) -> Dict[str, Any]:
        """Tính BERTScore tương đồng ngữ nghĩa bằng mô hình multilingual.

        Kiểm tra và cảnh báo nếu văn bản vượt ngưỡng ngữ cảnh tối đa của BERT (512 tokens).
        """
        empty_bert = {
            "precision": 0.0,
            "recall": 0.0,
            "f1": 0.0,
            "model": BERT_MODEL_NAME,
            "truncated": False,
        }

        if not reference.strip() or not candidate.strip():
            return empty_bert

        # Kiểm tra độ dài văn bản để phát hiện nguy cơ bị truncate
        ref_words = reference.split()
        cand_words = candidate.split()
        is_truncated = False

        if len(ref_words) > SAFE_WORD_THRESHOLD or len(cand_words) > SAFE_WORD_THRESHOLD:
            is_truncated = True
            warn_msg = (
                f"Văn bản vượt quá {SAFE_WORD_THRESHOLD} từ (Reference: {len(ref_words)} từ, "
                f"Candidate: {len(cand_words)} từ). Mô hình {BERT_MODEL_NAME} có thể đã tự động "
                f"cắt ngắn (truncated) để vừa giới hạn {MAX_BERT_TOKENS} token."
            )
            logger.warning(warn_msg)
            warnings.append(warn_msg)

        scorer = get_bert_scorer()
        if scorer is None:
            warn_msg = "Mô hình BERTScore chưa sẵn sàng hoặc gặp lỗi khởi tạo, điểm số trả về mặc định là 0.0."
            logger.error(warn_msg)
            warnings.append(warn_msg)
            return empty_bert

        try:
            # BERTScore nhận văn bản tự nhiên nguyên bản (có dấu)
            P, R, F1 = scorer.score([candidate.strip()], [reference.strip()])

            precision = round(float(P[0]), 4)
            recall = round(float(R[0]), 4)
            f1 = round(float(F1[0]), 4)

            # Ràng buộc kết quả trong khoảng hợp lệ [0.0000, 1.0000]
            precision = max(0.0, min(1.0, precision))
            recall = max(0.0, min(1.0, recall))
            f1 = max(0.0, min(1.0, f1))

            return {
                "precision": precision,
                "recall": recall,
                "f1": f1,
                "model": BERT_MODEL_NAME,
                "truncated": is_truncated,
            }
        except Exception as e:
            warn_msg = f"Lỗi tính toán BERTScore: {e}"
            logger.error(warn_msg)
            warnings.append(warn_msg)
            return empty_bert

    def evaluate(
        self,
        question: str,
        reference: str,
        candidate: str,
        category: str = "general",
    ) -> Dict[str, Any]:
        """Hàm chính thực thi toàn bộ quy trình đánh giá:

        1. Kiểm tra đầu vào (không rỗng, chỉ khoảng trắng).
        2. Tách từ tiếng Việt qua underthesea (format="text").
        3. Tính Cumulative BLEU-n (1..4) kèm Brevity Penalty qua sacrebleu.
        4. Tính ROUGE (1, 2, L) với cùng bộ token tiếng Việt.
        5. Tính BERTScore (Multilingual P/R/F1) kèm phát hiện truncation.
        6. Đóng gói payload JSON với warnings và metadata khoa học.
        """
        warnings: List[str] = []

        # 1. Validation rỗng / khoảng trắng
        q_clean = question.strip() if question else ""
        ref_clean = reference.strip() if reference else ""
        cand_clean = candidate.strip() if candidate else ""

        if not ref_clean or not cand_clean:
            raise ValueError("Cả câu trả lời tham chiếu (reference) và câu trả lời mô hình (candidate) không được để trống.")

        # 2. Tách từ tiếng Việt đồng nhất cho BLEU và ROUGE
        ref_seg, ref_tokens = self.segment_vietnamese(ref_clean, warnings)
        cand_seg, cand_tokens = self.segment_vietnamese(cand_clean, warnings)

        # 3. Tính toán 3 nhóm chỉ số
        bleu_results = self.compute_bleu(ref_seg, cand_seg)
        rouge_results = self.compute_rouge(ref_seg, cand_seg)
        bert_results = self.compute_bertscore(ref_clean, cand_clean, warnings)

        # 4. Trả về kết quả hoàn chỉnh
        return {
            "question": q_clean,
            "category": category,
            "bleu": bleu_results,
            "rouge": rouge_results,
            "bertscore": bert_results,
            "warnings": warnings,
            "tokens": {
                "reference_tokens": ref_tokens,
                "candidate_tokens": cand_tokens,
            },
            "metadata": {
                "tokenizer": "underthesea_word_tokenize_format_text",
                "bleu_type": "sentence_bleu_exp_smoothing_cumulative",
                "bleu_tokenizer": "whitespace_on_underthesea_segmented",
                "rouge_tokenizer": "whitespace_on_underthesea_segmented",
                "bertscore_model": BERT_MODEL_NAME,
                "bertscore_max_length": MAX_BERT_TOKENS,
            },
        }


# Global helper instance
chatbot_evaluator = ChatbotEvaluator()
