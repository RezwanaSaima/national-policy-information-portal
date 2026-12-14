"""
BGE cross-encoder reranker for second-stage retrieval.

Two-stage pipeline:
  Stage 1 — hybrid_search() retrieves k*2 candidates fast (bi-encoder ANN)
  Stage 2 — BGEReranker scores every (query, chunk) pair jointly (cross-encoder)

Model: BAAI/bge-reranker-v2-m3
  - Multilingual cross-encoder (100+ languages, including Bengali)
  - Designed to pair with BGE-M3 embeddings
  - ~560 MB in RAM

If the model is not cached locally, a PassthroughReranker is used instead,
which simply re-sorts the candidates by their vector retrieval score.
"""
from __future__ import annotations

import asyncio
import logging
from functools import lru_cache

from langchain_core.documents import Document

from app.core.config import settings

logger = logging.getLogger(__name__)

DocWithScore = tuple[Document, float]


class PassthroughReranker:
    """Fallback when BGE reranker model is not available locally.
    Simply re-sorts docs by their vector retrieval score."""

    async def rerank(
        self,
        query: str,
        docs_with_scores: list[DocWithScore],
        top_k: int,
        min_score: float = 0.0,
    ) -> list[DocWithScore]:
        ranked = sorted(docs_with_scores, key=lambda x: float(x[1]), reverse=True)
        return [(doc, round(float(s), 6)) for doc, s in ranked[:top_k] if float(s) >= min_score]


class BGEReranker:
    """Cross-encoder reranker wrapping BAAI/bge-reranker-v2-m3 via transformers directly."""

    def __init__(self, model_name: str) -> None:
        import torch
        from transformers import AutoModelForSequenceClassification, AutoTokenizer

        logger.info("Loading BGE reranker: %s", model_name)
        self._tokenizer = AutoTokenizer.from_pretrained(
            model_name,
            local_files_only=True,
        )
        self._model = AutoModelForSequenceClassification.from_pretrained(
            model_name,
            torch_dtype=torch.float32,
            local_files_only=True,
        )
        self._model.eval()
        self._torch = torch
        logger.info("BGE reranker ready.")

    def _rerank_sync(
        self,
        query: str,
        docs_with_scores: list[DocWithScore],
        top_k: int,
        min_score: float,
    ) -> list[DocWithScore]:
        if not docs_with_scores:
            return []

        pairs = [[query, doc.page_content] for doc, _ in docs_with_scores]

        try:
            with self._torch.no_grad():
                inputs = self._tokenizer(
                    pairs,
                    padding=True,
                    truncation=True,
                    max_length=512,
                    return_tensors="pt",
                )
                scores = self._model(**inputs).logits.squeeze(-1)
                cross_scores = self._torch.sigmoid(scores).tolist()
                if isinstance(cross_scores, float):
                    cross_scores = [cross_scores]

            ranked = sorted(
                zip(docs_with_scores, cross_scores),
                key=lambda x: x[1],
                reverse=True,
            )

            results: list[DocWithScore] = []
            for (doc, _original_score), cross_score in ranked[:top_k]:
                if cross_score < min_score:
                    break
                results.append((doc, round(float(cross_score), 6)))

            logger.debug(
                "Reranker: %d → %d docs (top score %.4f)",
                len(docs_with_scores),
                len(results),
                results[0][1] if results else 0.0,
            )
            return results

        except Exception as exc:
            logger.warning("Reranker inference failed (%s) — falling back to retrieval scores", exc)
            ranked_fallback = sorted(docs_with_scores, key=lambda x: float(x[1]), reverse=True)
            return [(doc, round(float(s), 6)) for doc, s in ranked_fallback[:top_k] if float(s) >= min_score]

    async def rerank(
        self,
        query: str,
        docs_with_scores: list[DocWithScore],
        top_k: int,
        min_score: float = 0.0,
    ) -> list[DocWithScore]:
        """Async wrapper — runs CPU-bound cross-encoder in a thread pool.
        Falls back to passthrough if inference exceeds RERANKER_TIMEOUT_S seconds."""
        try:
            return await asyncio.wait_for(
                asyncio.to_thread(self._rerank_sync, query, docs_with_scores, top_k, min_score),
                timeout=settings.RERANKER_TIMEOUT_S,
            )
        except asyncio.TimeoutError:
            logger.warning(
                "BGE reranker timed out after %.0fs — falling back to retrieval scores",
                settings.RERANKER_TIMEOUT_S,
            )
            ranked = sorted(docs_with_scores, key=lambda x: float(x[1]), reverse=True)
            return [(doc, round(float(s), 6)) for doc, s in ranked[:top_k] if float(s) >= min_score]


def _try_load_bge_reranker() -> BGEReranker | PassthroughReranker:
    try:
        return BGEReranker(settings.RERANKER_MODEL)
    except Exception as exc:
        logger.warning(
            "BGE reranker not available locally (%s). "
            "Using passthrough reranker (sort by retrieval score). "
            "To enable cross-encoder reranking, ensure '%s' is downloaded.",
            exc, settings.RERANKER_MODEL,
        )
        return PassthroughReranker()


@lru_cache(maxsize=1)
def get_reranker() -> BGEReranker | PassthroughReranker:
    """Singleton — loaded once at startup, reused for every query."""
    return _try_load_bge_reranker()
