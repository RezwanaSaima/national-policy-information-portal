from __future__ import annotations

import asyncio
import logging
from typing import Annotated

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from app.api.middleware.auth import require_admin_token
from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)


class CollectionStats(BaseModel):
    name: str
    vectors_count: int
    status: str  # green | yellow | red


class AdminStatsResponse(BaseModel):
    collection: CollectionStats
    embedder: str
    reranker: str
    groq_configured: bool


@router.get("/admin/stats", response_model=AdminStatsResponse)
async def admin_stats(
    _token: Annotated[dict, Depends(require_admin_token)],
) -> AdminStatsResponse:
    from app.retrieval.vector_store import get_qdrant_client

    try:
        client = get_qdrant_client()
        info = await asyncio.wait_for(
            client.get_collection(settings.QDRANT_COLLECTION_NAME),
            timeout=3.0,
        )
        status_val = info.status.value if hasattr(info.status, "value") else str(info.status)
        collection = CollectionStats(
            name=settings.QDRANT_COLLECTION_NAME,
            vectors_count=info.vectors_count or 0,
            status=status_val,
        )
    except Exception as exc:
        logger.warning("Could not get Qdrant collection info: %s", exc)
        collection = CollectionStats(
            name=settings.QDRANT_COLLECTION_NAME,
            vectors_count=0,
            status="red",
        )

    return AdminStatsResponse(
        collection=collection,
        embedder=settings.EMBEDDING_MODEL,
        reranker=settings.RERANKER_MODEL,
        groq_configured=bool(settings.GROQ_API_KEY),
    )
