"""Bộ kiểm thử đơn vị & tích hợp cho module đánh giá Chatbot AI:

1. Test 1: Đánh giá câu trả lời tiếng Việt chuẩn -> Kiểm tra các chỉ số nằm trong [0.0, 1.0].
2. Test 2: Kiểm tra bắt lỗi chuỗi rỗng / chỉ chứa khoảng trắng -> Raise ValueError / HTTP 400.
3. Test 3: Kiểm tra cảnh báo văn bản quá dài (> 400 từ) -> Phát hiện truncation trong warnings.
4. Test 4: Kiểm tra gọi API endpoint POST /api/v1/evaluate qua TestClient -> Status 200, success: True.
"""

import os
import sys
from unittest.mock import MagicMock, patch
import pytest
import torch
from fastapi.testclient import TestClient

# Đảm bảo chatbot-service root nằm trong sys.path
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
SERVICE_ROOT = os.path.dirname(CURRENT_DIR)
if SERVICE_ROOT not in sys.path:
    sys.path.insert(0, SERVICE_ROOT)

from app.main import app
from app.services.evaluator import ChatbotEvaluator, chatbot_evaluator


@pytest.fixture(autouse=True)
def mock_bert_scorer_if_needed():
    """Fixture giả lập nhẹ BERTScorer để test suite chạy siêu nhanh và ổn định,

    ngay cả khi chưa tải xong model 700MB về máy cục bộ.
    """
    mock_scorer = MagicMock()
    # Mock hàm score trả về tensor precision=0.88, recall=0.85, f1=0.86
    mock_scorer.score.return_value = (
        torch.tensor([0.8825]),
        torch.tensor([0.8514]),
        torch.tensor([0.8667]),
    )

    with patch("app.services.evaluator.get_bert_scorer", return_value=mock_scorer):
        yield mock_scorer


def test_evaluator_standard_vietnamese():
    """Test 1: Gọi evaluator với câu tiếng Việt chuẩn.

    Assert các trường BLEU/ROUGE/BERTScore đều là float trong khoảng [0, 1].
    """
    evaluator = ChatbotEvaluator()

    question = "Khách sạn có buffet sáng miễn phí không?"
    reference = "Khách sạn Grand Luxury cung cấp bữa sáng buffet miễn phí hàng ngày từ 6h00 đến 10h00 tại nhà hàng chính."
    candidate = "Dạ khách sạn có phục vụ buffet sáng miễn phí mỗi ngày từ 6:00 đến 10:00 sáng cho khách lưu trú."

    result = evaluator.evaluate(
        question=question,
        reference=reference,
        candidate=candidate,
        category="services",
    )

    # 1. Kiểm tra cấu trúc tổng thể
    assert "bleu" in result
    assert "rouge" in result
    assert "bertscore" in result
    assert "warnings" in result
    assert "tokens" in result
    assert "metadata" in result

    # 2. Kiểm tra BLEU scores
    bleu = result["bleu"]
    assert 0.0 <= bleu["score"] <= 1.0
    assert 0.0 <= bleu["bleu_1"] <= 1.0
    assert 0.0 <= bleu["bleu_2"] <= 1.0
    assert 0.0 <= bleu["bleu_3"] <= 1.0
    assert 0.0 <= bleu["bleu_4"] <= 1.0
    assert bleu["type"] == "Sentence-BLEU"

    # 3. Kiểm tra ROUGE scores
    rouge = result["rouge"]
    for metric_name in ["rouge_1", "rouge_2", "rouge_l"]:
        metric = rouge[metric_name]
        assert 0.0 <= metric["precision"] <= 1.0
        assert 0.0 <= metric["recall"] <= 1.0
        assert 0.0 <= metric["f1"] <= 1.0

    # 4. Kiểm tra BERTScore
    bert = result["bertscore"]
    assert 0.0 <= bert["precision"] <= 1.0
    assert 0.0 <= bert["recall"] <= 1.0
    assert 0.0 <= bert["f1"] <= 1.0
    assert bert["model"] == "bert-base-multilingual-cased"
    assert bert["truncated"] is False

    # 5. Kiểm tra tokens phân tách
    assert len(result["tokens"]["reference_tokens"]) > 0
    assert len(result["tokens"]["candidate_tokens"]) > 0


def test_evaluator_empty_inputs_raise_value_error():
    """Test 2: Gọi với reference hoặc candidate rỗng/khoảng trắng.

    Assert raise ValueError.
    """
    evaluator = ChatbotEvaluator()

    # Reference rỗng
    with pytest.raises(ValueError) as excinfo1:
        evaluator.evaluate(
            question="Có bể bơi không?",
            reference="   ",
            candidate="Có bể bơi vô cực trên tầng thượng.",
        )
    assert "không được để trống" in str(excinfo1.value)

    # Candidate rỗng
    with pytest.raises(ValueError) as excinfo2:
        evaluator.evaluate(
            question="Có bể bơi không?",
            reference="Khách sạn có bể bơi ngoài trời.",
            candidate="",
        )
    assert "không được để trống" in str(excinfo2.value)


def test_evaluator_long_text_truncation_warning():
    """Test 3: Gọi với câu dài > 400 từ.

    Assert warnings có chứa thông báo truncation và cờ truncated=True.
    """
    evaluator = ChatbotEvaluator()

    # Tạo câu dài hơn 420 từ
    long_candidate = "khách sạn Grand Luxury cung cấp dịch vụ tiện ích sang trọng " * 50
    short_reference = "Khách sạn có đầy đủ dịch vụ phòng cao cấp."

    result = evaluator.evaluate(
        question="Hãy giới thiệu chi tiết về dịch vụ khách sạn?",
        reference=short_reference,
        candidate=long_candidate,
    )

    # Kiểm tra cờ truncated của BERTScore
    assert result["bertscore"]["truncated"] is True

    # Kiểm tra trong warnings có chứa cảnh báo
    has_truncation_warn = any("vượt quá 400 từ" in w or "truncated" in w for w in result["warnings"])
    assert has_truncation_warn is True


def test_api_evaluation_endpoint():
    """Test 4: Gọi API endpoint POST /api/v1/evaluate qua TestClient của FastAPI.

    Assert status_code=200 và có trường success: true.
    """
    client = TestClient(app)

    payload = {
        "question": "Giờ check-in và check-out của khách sạn là mấy giờ?",
        "reference": "Giờ check-in tiêu chuẩn là từ 14:00 và giờ check-out là trước 12:00 trưa.",
        "candidate": "Dạ khách sạn nhận phòng từ 14h chiều và trả phòng trước 12h trưa ạ.",
        "category": "checkin",
    }

    response = client.post("/api/v1/evaluate", json=payload)
    assert response.status_code == 200

    body = response.json()
    assert body["success"] is True
    assert "data" in body
    assert body["message"] == "Đánh giá câu trả lời Chatbot AI thành công"

    data = body["data"]
    assert "bleu" in data
    assert "rouge" in data
    assert "bertscore" in data
    assert data["category"] == "checkin"
    assert data["question"] == payload["question"]


def test_api_evaluation_endpoint_validation_error():
    """Kiểm tra validation HTTP 422 hoặc HTTP 400 khi gửi dữ liệu không hợp lệ."""
    client = TestClient(app)

    # Gửi body thiếu reference
    bad_payload = {
        "question": "Test",
        "candidate": "Câu trả lời",
    }
    response = client.post("/api/v1/evaluate", json=bad_payload)
    assert response.status_code == 422  # Pydantic validation error

    # Gửi reference toàn khoảng trắng
    blank_payload = {
        "reference": "     ",
        "candidate": "Câu trả lời",
    }
    response2 = client.post("/api/v1/evaluate", json=blank_payload)
    assert response2.status_code in [400, 422]
