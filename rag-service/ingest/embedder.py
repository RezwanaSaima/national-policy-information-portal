"""
Dense encoder for document ingestion.

# ponytail: English-only, dense-only — see app/retrieval/embeddings.py for
# why (512MB deploy target). This must stay in sync with that module's
# EMBEDDING_MODEL; a query embedder and a document embedder producing
# different vector spaces silently returns garbage search results.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass
from functools import lru_cache

from fastembed import TextEmbedding

logger = logging.getLogger(__name__)


@dataclass
class EmbeddedVector:
    dense: list[float]


class DenseEncoder:
    """Thin wrapper around fastembed's TextEmbedding that returns EmbeddedVector objects."""

    def __init__(self, model_name: str = "BAAI/bge-small-en-v1.5") -> None:
        logger.info("Loading dense encoder: %s", model_name)
        self._model = TextEmbedding(model_name)
        self.dense_dim = len(next(self._model.embed(["dim probe"])))
        logger.info("Dense encoder ready (dense_dim=%d).", self.dense_dim)

    def encode_batch(self, texts: list[str], batch_size: int = 8, **_ignored) -> list[EmbeddedVector]:
        """Encode a list of texts; returns one EmbeddedVector per text.

        `**_ignored` swallows the old max_length kwarg some callers still pass —
        fastembed's TextEmbedding.embed() doesn't take one, it truncates
        internally to the model's own max sequence length.
        """
        if not texts:
            return []
        return [EmbeddedVector(dense=v.tolist()) for v in self._model.embed(texts, batch_size=batch_size)]

    def encode_single(self, text: str) -> EmbeddedVector:
        return self.encode_batch([text])[0]


@lru_cache(maxsize=1)
def get_encoder(model_name: str = "BAAI/bge-small-en-v1.5") -> DenseEncoder:
    """Singleton encoder — model is loaded once and cached for the process lifetime."""
    return DenseEncoder(model_name)
