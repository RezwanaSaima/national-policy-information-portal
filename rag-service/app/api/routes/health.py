from __future__ import annotations

import asyncio
import logging

from fastapi import APIRouter

from app.core.config import settings
from app.retrieval.vector_store import get_qdrant_client

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("")
async def health_check() -> dict:
    checks: dict[str, str] = {}

    # ── Qdrant connectivity ───────────────────────────────────
    try:
        client = get_qdrant_client()
        collections_response = await asyncio.wait_for(
            client.get_collections(), timeout=2.0
        )
        names = [c.name for c in collections_response.collections]
        if settings.QDRANT_COLLECTION_NAME in names:
            # Also report vector count
            try:
                info = await asyncio.wait_for(
                    client.get_collection(settings.QDRANT_COLLECTION_NAME), timeout=2.0
                )
                count = info.vectors_count or 0
                checks["qdrant"] = "ok"
                checks["collection"] = "ok" if count > 0 else "empty — run ingest to add documents"
                checks["vector_count"] = str(count)
            except Exception:
                checks["qdrant"] = "ok"
                checks["collection"] = "ok"
        else:
            checks["qdrant"] = "ok"
            checks["collection"] = "missing — collection not created yet"
            checks["vector_count"] = "0"
    except asyncio.TimeoutError:
        checks["qdrant"] = "timeout"
        checks["collection"] = "unknown"
    except Exception as exc:
        logger.warning("Qdrant health check failed: %s", exc)
        checks["qdrant"] = "unavailable"
        checks["collection"] = "unknown"

    # ── Embedding model ───────────────────────────────────────
    try:
        from app.retrieval.embeddings import get_embedder
        get_embedder()
        checks["embedder"] = "ok"
    except Exception as exc:
        checks["embedder"] = f"error: {exc}"

    # ── Reranker ──────────────────────────────────────────────
    try:
        from app.retrieval.reranker import get_reranker, BGEReranker
        reranker = get_reranker()
        checks["reranker"] = "ok (cross-encoder)" if isinstance(reranker, BGEReranker) else "degraded (passthrough — BGE model not cached locally)"
    except Exception as exc:
        checks["reranker"] = f"error: {exc}"

    # ── LLM provider ─────────────────────────────────────────
    try:
        from app.llm.factory import get_llm_provider
        llm = get_llm_provider()
        checks["llm"] = f"ok ({settings.LLM_PROVIDER})" if llm is not None else f"unavailable — {settings.LLM_PROVIDER.upper()}_API_KEY not set"
    except Exception as exc:
        checks["llm"] = f"error: {exc}"

    overall = (
        "ok"
        if checks.get("qdrant") == "ok" and checks.get("embedder") == "ok"
        else "degraded"
    )

    return {
        "status": overall,
        "service": "rag-service",
        "version": "1.0.0",
        "checks": checks,
    }
