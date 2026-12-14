"""
Qdrant collection setup for the single-collection architecture.

One collection (npip_policies) holds all ministry documents.
Ministry filtering is done via Qdrant payload filters at query time.

Named vector space:
  "dense" — 384-dim cosine (bge-small-en-v1.5 dense encoder)

# ponytail: dense-only. Was dense+sparse hybrid (BGE-M3) — dropped the
# sparse ("lexical weights") vector space when the embedder swapped to a
# smaller model that doesn't produce one. See ingest/embedder.py.

Payload indexes let Qdrant push-down filters before scoring:
  ministry_id, document_type, language, date
"""
from __future__ import annotations

import logging

from qdrant_client import QdrantClient
from qdrant_client.models import (
    Distance,
    PayloadSchemaType,
    VectorParams,
)

COLLECTION_NAME = "npip_policies"
DENSE_DIM = 384
DENSE_VECTOR_NAME = "dense"

logger = logging.getLogger(__name__)

_INDEXED_FIELDS: list[tuple[str, PayloadSchemaType]] = [
    ("ministry_id",    PayloadSchemaType.KEYWORD),
    ("document_id",    PayloadSchemaType.KEYWORD),
    ("document_type",  PayloadSchemaType.KEYWORD),
    ("language",       PayloadSchemaType.KEYWORD),
    ("date",           PayloadSchemaType.KEYWORD),
    ("section",        PayloadSchemaType.TEXT),     # full-text index for section heading search
    ("chunk_id",       PayloadSchemaType.KEYWORD),  # deterministic point lookup
]


def ensure_collection(client: QdrantClient, recreate: bool = False) -> bool:
    """
    Create the npip_policies collection if it doesn't already exist.

    Returns True if a new collection was created, False if it already existed.
    Pass recreate=True to drop and recreate (used by the reset CLI command).
    """
    existing = {c.name for c in client.get_collections().collections}

    if recreate and COLLECTION_NAME in existing:
        logger.info("Dropping existing collection '%s'.", COLLECTION_NAME)
        client.delete_collection(COLLECTION_NAME)
        existing.discard(COLLECTION_NAME)

    if COLLECTION_NAME in existing:
        logger.info("Collection '%s' already exists — skipping creation.", COLLECTION_NAME)
        return False

    logger.info("Creating collection '%s'.", COLLECTION_NAME)
    client.create_collection(
        collection_name=COLLECTION_NAME,
        vectors_config={
            DENSE_VECTOR_NAME: VectorParams(
                size=DENSE_DIM,
                distance=Distance.COSINE,
            ),
        },
    )

    for field_name, field_type in _INDEXED_FIELDS:
        logger.debug("Creating payload index on '%s'.", field_name)
        client.create_payload_index(
            collection_name=COLLECTION_NAME,
            field_name=field_name,
            field_schema=field_type,
        )

    logger.info("Collection '%s' created with %d payload indexes.", COLLECTION_NAME, len(_INDEXED_FIELDS))
    return True


def collection_stats(client: QdrantClient) -> dict:
    """Return basic stats about the collection for the CLI stats command."""
    existing = {c.name for c in client.get_collections().collections}
    if COLLECTION_NAME not in existing:
        return {"exists": False, "collection": COLLECTION_NAME}

    info = client.get_collection(COLLECTION_NAME)
    return {
        "exists": True,
        "collection": COLLECTION_NAME,
        "vectors_count": info.vectors_count,
        "points_count": info.points_count,
        "status": info.status,
        "dense_dim": DENSE_DIM,
    }
