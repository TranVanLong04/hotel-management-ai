import time
from datetime import datetime
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logger import logger
from app.api.routes.chat import router as chat_router
from app.api.routes.evaluation import router as evaluation_router
from app.services.evaluator import init_evaluation_models

START_TIME = time.time()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Quản lý vòng đời khởi động và kết thúc của Chatbot Service.

    Lý do cần preload BERTScore model:
    - Mô hình bert-base-multilingual-cased có kích thước ~700MB.
    - Việc tải trước lúc khởi động (startup) đảm bảo model chỉ nạp 1 lần duy nhất vào RAM/VRAM
      (Singleton pattern), giúp tránh tình trạng giật/lag (latency spike) ở request đầu tiên
      và giữ cho các request đánh giá tiếp theo luôn đạt tốc độ xử lý tối ưu.
    """
    logger.info("==================================================")
    logger.info("Grand Luxury Chatbot Service starting up...")
    logger.info(f"Environment: {settings.ENVIRONMENT}")
    logger.info(f"Listening on: {settings.HOST}:{settings.PORT}")
    logger.info(f"Chat Model: {settings.OPENAI_CHAT_MODEL}")
    logger.info(f"Embedding Model: {settings.OPENAI_EMBEDDING_MODEL}")

    logger.info("Pre-loading mô hình BERTScore cho module đánh giá chất lượng...")
    try:
        init_evaluation_models()
    except Exception as e:
        logger.warning(
            f"Chưa thể preload mô hình BERTScore lúc startup: {e}. "
            f"Model sẽ được nạp khi có request đầu tiên."
        )

    logger.info("==================================================")
    yield
    logger.info("Grand Luxury Chatbot Service shutting down...")


app = FastAPI(
    title="Grand Luxury Hotel AI Chatbot Service",
    description="Intelligent AI Assistant powered by OpenAI GPT, RAG, and LangChain for Grand Luxury Hotel",
    version="1.0.0",
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routers
app.include_router(chat_router)
app.include_router(evaluation_router, prefix="/api/v1")


@app.get("/health", tags=["Health"])
@app.get("/api/v1/health", tags=["Health"])
async def health_check():
    """Health check endpoint for container probes and API gateway."""
    uptime_seconds = round(time.time() - START_TIME, 2)
    return {
        "status": "ok",
        "service": "grand-luxury-chatbot-service",
        "version": "1.0.0",
        "uptime_seconds": uptime_seconds,
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "environment": settings.ENVIRONMENT,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host=settings.HOST,
        port=settings.PORT,
        reload=(settings.ENVIRONMENT == "development"),
    )
