"""Router Endpoint đánh giá chất lượng câu trả lời Chatbot AI bằng BLEU, ROUGE, BERTScore.

Đường dẫn: POST /api/v1/evaluate
Quy chuẩn:
- Validate input qua Pydantic model (min_length, max_length, cấm rỗng/khoảng trắng).
- Chạy tính toán qua `run_in_threadpool` để không block FastAPI Event Loop.
- Trả về response chuẩn { success, data, message }.
"""

from typing import Any, Dict, Optional
from fastapi import APIRouter, HTTPException, status
from fastapi.concurrency import run_in_threadpool
from pydantic import BaseModel, Field, field_validator
from app.core.logger import logger
from app.services.evaluator import chatbot_evaluator

router = APIRouter(tags=["Evaluation"])


class EvaluationRequest(BaseModel):
    """Schema dữ liệu đầu vào cho yêu cầu đánh giá câu trả lời."""

    question: Optional[str] = Field(
        default="",
        max_length=2000,
        description="Nội dung câu hỏi của khách hàng (nếu có)",
    )
    reference: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="Câu trả lời mẫu / chuẩn (Ground Truth)",
    )
    candidate: str = Field(
        ...,
        min_length=1,
        max_length=2000,
        description="Câu trả lời do Chatbot AI sinh ra cần đánh giá",
    )
    category: str = Field(
        default="general",
        max_length=100,
        description="Nhóm hoặc chủ đề câu hỏi (vd: room_pricing, checkin, services)",
    )

    @field_validator("reference", "candidate")
    @classmethod
    def validate_not_blank(cls, v: str) -> str:
        """Kiểm tra không được để chuỗi rỗng hoặc chỉ toàn khoảng trắng."""
        if not v or not v.strip():
            raise ValueError("Nội dung không được để trống hoặc chỉ chứa khoảng trắng.")
        return v.strip()


class EvaluationResponse(BaseModel):
    """Schema response chuẩn của hệ thống: { success, data, message }."""

    success: bool = True
    data: Dict[str, Any]
    message: str


@router.post(
    "/evaluate",
    response_model=EvaluationResponse,
    summary="Đánh giá câu trả lời Chatbot bằng BLEU, ROUGE và BERTScore",
    description="Nhận câu hỏi, câu trả lời mẫu và câu trả lời AI để tính toán đồng thời các chỉ số BLEU (1-4), ROUGE (1, 2, L) và BERTScore (Multilingual).",
)
async def evaluate_chatbot_response(req: EvaluationRequest):
    """Endpoint đánh giá chất lượng câu trả lời Chatbot AI.

    Sử dụng run_in_threadpool để chạy tác vụ tính toán NLP nặng trên worker thread,
    đảm bảo không làm nghẽn Event Loop của FastAPI.
    """
    logger.info(
        f"Nhận yêu cầu đánh giá câu hỏi (Category: '{req.category}', "
        f"Ref len: {len(req.reference)} chars, Cand len: {len(req.candidate)} chars)"
    )

    try:
        # Chuyển tác vụ tính toán CPU/GPU sang ThreadPool để giữ Event Loop luôn non-blocking
        result = await run_in_threadpool(
            chatbot_evaluator.evaluate,
            question=req.question,
            reference=req.reference,
            candidate=req.candidate,
            category=req.category,
        )

        return EvaluationResponse(
            success=True,
            data=result,
            message="Đánh giá câu trả lời Chatbot AI thành công",
        )

    except ValueError as ve:
        logger.warning(f"Lỗi validation nghiệp vụ khi đánh giá: {ve}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(ve),
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Lỗi hệ thống khi xử lý đánh giá chatbot: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Lỗi nội bộ máy chủ khi tính toán điểm đánh giá: {str(e)}",
        )
