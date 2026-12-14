from __future__ import annotations

import logging
import sys
from pydantic import model_validator
from pydantic_settings import BaseSettings

logger = logging.getLogger(__name__)


class Settings(BaseSettings):
    ENVIRONMENT: str = "development"
    PORT: int = 8000
    LOG_LEVEL: str = "info"

    # LLM provider — "groq" or "deepseek"
    LLM_PROVIDER: str = "deepseek"

    # Groq LLM
    GROQ_API_KEY: str = ""
    GROQ_MODEL: str = "qwen/qwen3.6-27b"
    GROQ_ANALYSIS_MODEL: str = "groq/compound-mini"

    # DeepSeek LLM
    DEEPSEEK_API_KEY: str = ""
    DEEPSEEK_MODEL: str = "deepseek-chat"
    DEEPSEEK_ANALYSIS_MODEL: str = "deepseek-chat"

    # Embeddings — dense-only, English-only.
    # ponytail: was BAAI/bge-m3 (multilingual dense+sparse, ~2.2GB) — swapped
    # for a 512MB deploy target. See app/retrieval/embeddings.py.
    EMBEDDING_MODEL: str = "BAAI/bge-small-en-v1.5"

    # Reranker — cross-encoder that reads query+doc jointly (second-stage retrieval)
    RERANKER_MODEL: str = "BAAI/bge-reranker-v2-m3"
    RERANKER_MIN_SCORE: float = 0.01
    RERANKER_TIMEOUT_S: float = 0.5

    # RAG answer generation — top retrieved chunk must meet this score
    # (cross-encoder score if the reranker is loaded, else raw dense cosine
    # similarity). Kept low so weak-but-plausible matches still pass through.
    RAG_MIN_EVIDENCE_SCORE: float = 0.01

    # LLM generation timeout in seconds
    LLM_TIMEOUT_S: float = 25.0

    # Qdrant vector store
    QDRANT_URL: str = "http://localhost:6333"
    QDRANT_API_KEY: str = ""
    QDRANT_COLLECTION_NAME: str = "npip_policies"
    DENSE_VECTOR_NAME: str = "dense"

    # Auth — shared with gateway; both services use the same secret to sign/verify JWTs
    JWT_SECRET: str = ""

    # CORS — stored as comma-separated string to avoid pydantic_settings JSON-parsing
    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:4000,http://localhost:5173"

    @property
    def allowed_origins(self) -> list[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",") if o.strip()]

    @model_validator(mode="after")
    def _warn_missing_secrets(self) -> "Settings":
        is_prod = self.ENVIRONMENT.lower() == "production"
        missing: list[str] = []

        if self.LLM_PROVIDER == "groq" and not self.GROQ_API_KEY:
            missing.append("GROQ_API_KEY")
        if self.LLM_PROVIDER == "deepseek" and not self.DEEPSEEK_API_KEY:
            missing.append("DEEPSEEK_API_KEY")
        if not self.JWT_SECRET:
            missing.append("JWT_SECRET")

        if missing:
            msg = f"Missing environment variables: {', '.join(missing)}"
            if is_prod:
                print(f"[FATAL] {msg}", file=sys.stderr)
                sys.exit(1)
            else:
                logger.warning("%s — set these in .env for full functionality", msg)

        return self

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
