"""
Dense-embedding adapter for the RAG query path.

# ponytail: English-only, dense-only. Swapped from BGE-M3 (multilingual
# dense+sparse hybrid, ~2.2GB) to fastembed's bge-small-en-v1.5 (~70MB
# ONNX, no torch) to fit a 512MB deploy target. Bengali queries will
# embed poorly with this model — restore BGE-M3 (see git history) once
# the service has 2GB+ RAM to work with.
"""
from __future__ import annotations

import asyncio
import logging
from dataclasses import dataclass
from functools import lru_cache

from fastembed import TextEmbedding

from app.core.config import settings

logger = logging.getLogger(__name__)


@dataclass
class QueryEmbedding:
    dense: list[float]


class DenseEmbedder:
    """Wraps fastembed's TextEmbedding for query-time use inside the FastAPI process."""

    def __init__(self, model_name: str) -> None:
        logger.info("Loading dense query encoder: %s", model_name)
        self._model = TextEmbedding(model_name)
        logger.info("Dense query encoder ready.")

    def embed_query_sync(self, text: str) -> QueryEmbedding:
        (vec,) = self._model.embed([text])
        return QueryEmbedding(dense=vec.tolist())

    async def embed_query(self, text: str) -> QueryEmbedding:
        return await asyncio.to_thread(self.embed_query_sync, text)


@lru_cache(maxsize=1)
def get_embedder() -> DenseEmbedder:
    """Singleton — loaded once at startup, reused for every query."""
    return DenseEmbedder(settings.EMBEDDING_MODEL)
