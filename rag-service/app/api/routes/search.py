from __future__ import annotations

import logging
import time
from typing import Any, Optional

from fastapi import APIRouter, HTTPException, Query

from app.models.schemas import SearchRequest, SearchResponse, SourceDocument
from app.rag.graph import get_rag_graph

logger = logging.getLogger(__name__)
router = APIRouter()


def _build_initial_state(
    q: str,
    language: str,
    limit: int,
    filters: dict[str, Any],
) -> dict[str, Any]:
    return {
        "query":                    q,
        "language":                 language,
        "filters":                  filters,
        "limit":                    limit,
        # language detection
        "detected_language":        "",
        # query analysis
        "query_intent":             "general",
        "query_topics":             [],
        # ministry identification
        "identified_ministry":      None,
        "ministry_confidence":      0.0,
        # query reformulation
        "reformulated_query":       "",
        # retrieval
        "retrieved_docs":           [],
        # relevance evaluation
        "relevant_docs":            [],
        "relevance_evaluation":     "insufficient",
        # evidence validation
        "evidence_status":          "insufficient",
        # answer generation
        "answer":                   "",
        "key_points":               [],
        "follow_ups":               [],
        # citation validation
        "validated_citation_count": 0,
        # final output
        "sources":                  [],
        # error
        "error":                    None,
    }


def _state_to_response(q: str, result: dict[str, Any], took_ms: float) -> SearchResponse:
    raw_sources = result.get("sources") or []
    sources = []
    for s in raw_sources:
        try:
            sources.append(SourceDocument(**s))
        except Exception:
            pass  # skip malformed source entries

    return SearchResponse(
        query=q,
        answer=result.get("answer", ""),
        key_points=result.get("key_points") or [],
        sources=sources,
        evidence_status=result.get("evidence_status", "insufficient"),
        follow_ups=result.get("follow_ups") or [],
        total=len(sources),
        took=took_ms,
    )


@router.post("/search", response_model=SearchResponse)
async def search_post(request: SearchRequest) -> SearchResponse:
    start = time.perf_counter()
    graph = get_rag_graph()

    raw_filters = request.filters.model_dump() if request.filters else {}
    # Accept shorthand ministry/category fields from the frontend POST body
    if request.ministry and request.ministry != "all":
        raw_filters.setdefault("ministryId", request.ministry)
    if request.category and request.category != "all":
        raw_filters.setdefault("type", request.category)

    initial_state = _build_initial_state(
        q=request.q,
        language=request.language,
        limit=request.limit,
        filters=raw_filters,
    )

    try:
        result = await graph.ainvoke(initial_state)
    except Exception as exc:
        logger.error("RAG graph error for query %r: %s", request.q[:80], exc)
        raise HTTPException(status_code=500, detail="Search pipeline failed.") from exc

    took_ms = round((time.perf_counter() - start) * 1000, 2)
    return _state_to_response(request.q, result, took_ms)


@router.get("/search", response_model=SearchResponse)
async def search_get(
    q: str = Query(..., min_length=1, max_length=512, description="Search query"),
    language: str = Query(default="both"),
    limit: int = Query(default=6, ge=1, le=20),
    ministry: Optional[str] = Query(default=None, description="Ministry ID filter"),
    category: Optional[str] = Query(default=None, description="Document type filter"),
) -> SearchResponse:
    start = time.perf_counter()
    graph = get_rag_graph()

    filters: dict[str, Any] = {}
    if ministry and ministry != "all":
        filters["ministryId"] = ministry
    if category and category != "all":
        filters["type"] = category

    lang = language if language in ("en", "bn", "both") else "both"
    initial_state = _build_initial_state(q=q, language=lang, limit=limit, filters=filters)

    try:
        result = await graph.ainvoke(initial_state)
    except Exception as exc:
        logger.error("RAG graph error for query %r: %s", q[:80], exc)
        raise HTTPException(status_code=500, detail="Search pipeline failed.") from exc

    took_ms = round((time.perf_counter() - start) * 1000, 2)
    return _state_to_response(q, result, took_ms)
