"""
Qdrant dense cosine-similarity search. Compatible with qdrant-client 1.19+
and Qdrant server 1.11+.

All ministry/type/language filtering is done as a Qdrant payload filter
passed alongside the vector query.
"""
from __future__ import annotations

import logging
from typing import Any, Optional

from langchain_core.documents import Document
from qdrant_client import AsyncQdrantClient
from qdrant_client.models import (
    FieldCondition,
    Filter,
    MatchValue,
)

from app.core.config import settings
from app.retrieval.embeddings import get_embedder

logger = logging.getLogger(__name__)


def _new_qdrant_client() -> AsyncQdrantClient:
    """Create a fresh AsyncQdrantClient for each search to avoid stale HTTP connections."""
    return AsyncQdrantClient(
        url=settings.QDRANT_URL,
        api_key=settings.QDRANT_API_KEY or None,
        check_compatibility=False,
    )

# Public alias used by health.py, admin.py, seeder.py
get_qdrant_client = _new_qdrant_client


def _build_filter(filters: dict[str, Any]) -> Optional[Filter]:
    """Convert a simple {field: value} dict into a Qdrant Filter.

    When a ministryId filter is present, documents stored under the
    'general' ministry (user-uploaded via knowledge-data/) are always
    included alongside the matched ministry's documents.
    """
    if not filters:
        return None

    # Accept both camelCase (from API) and snake_case (from internal nodes)
    ministry_id = filters.get("ministryId") or filters.get("ministry_id")
    other = {k: v for k, v in filters.items() if k not in ("ministryId", "ministry_id") and v is not None}

    other_conditions = [
        FieldCondition(key=field, match=MatchValue(value=value))
        for field, value in other.items()
    ]

    if ministry_id:
        # Match the detected ministry OR "general" (user-uploaded documents)
        ministry_condition = Filter(
            should=[
                FieldCondition(key="ministry_id", match=MatchValue(value=ministry_id)),
                FieldCondition(key="ministry_id", match=MatchValue(value="general")),
            ]
        )
        if other_conditions:
            return Filter(must=[ministry_condition, *other_conditions])
        return ministry_condition

    return Filter(must=other_conditions) if other_conditions else None


# ponytail: dense-only cosine search. Was dense+sparse hybrid with RRF
# fusion (BGE-M3) — dropped when the embedder swapped to a small
# dense-only model (see app/retrieval/embeddings.py). Restore the RRF
# merge (git history has it) alongside BGE-M3 if RAM budget allows.
async def hybrid_search(
    query: str,
    k: int = 10,
    filters: Optional[dict[str, Any]] = None,
) -> list[tuple[Document, float]]:
    """
    Dense cosine-similarity retrieval via qdrant-client's query_points API.
    Returns [] if the collection doesn't exist.
    """
    embedder = get_embedder()
    qe = await embedder.embed_query(query)

    qdrant_filter = _build_filter(filters or {})

    client = _new_qdrant_client()
    try:
        try:
            resp = await client.query_points(
                collection_name=settings.QDRANT_COLLECTION_NAME,
                query=qe.dense,
                using=settings.DENSE_VECTOR_NAME,
                query_filter=qdrant_filter,
                limit=k,
                with_payload=True,
            )
        except Exception as exc:
            msg = str(exc).lower()
            if "not found" in msg or "doesn't exist" in msg or "does not exist" in msg:
                logger.warning(
                    "Qdrant collection '%s' not found — no documents ingested yet.",
                    settings.QDRANT_COLLECTION_NAME,
                )
                return []
            logger.error("Qdrant query error (%s): %s", type(exc).__name__, exc)
            raise
    finally:
        await client.close()

    logger.info("Dense search: %d results", len(resp.points))

    docs_with_scores: list[tuple[Document, float]] = []
    for hit in resp.points:
        payload = hit.payload or {}
        doc = Document(
            page_content=payload.get("text", ""),
            metadata=payload,
        )
        docs_with_scores.append((doc, hit.score))

    return docs_with_scores
