"""
Seed the Qdrant collection with sample Bangladesh government policy documents.
Called automatically on first startup if the collection is empty.
"""
from __future__ import annotations

import asyncio
import logging
import uuid

from qdrant_client.models import PointStruct

from app.seed.sample_data import SAMPLE_CHUNKS

logger = logging.getLogger(__name__)

COLLECTION_NAME = "npip_policies"
DENSE_VECTOR_NAME = "dense"


async def seed_if_empty() -> int:
    """
    Create the Qdrant collection if needed and seed it with sample data if empty.
    Returns the number of points inserted (0 if collection already had data).
    """
    from app.retrieval.vector_store import get_qdrant_client
    from app.retrieval.embeddings import get_embedder
    from app.core.config import settings
    from qdrant_client import QdrantClient
    from ingest.collection import ensure_collection

    sync_client = QdrantClient(url=settings.QDRANT_URL, api_key=settings.QDRANT_API_KEY or None)
    ensure_collection(sync_client)

    client = get_qdrant_client()
    try:
        info = await client.get_collection(COLLECTION_NAME)
        existing_count = info.vectors_count or 0
    except Exception:
        existing_count = 0

    if existing_count > 0:
        logger.info(
            "Collection '%s' already has %d vectors — skipping seed.",
            COLLECTION_NAME, existing_count,
        )
        return 0

    logger.info("Seeding %d sample policy chunks…", len(SAMPLE_CHUNKS))
    embedder = get_embedder()
    points: list[PointStruct] = []

    for chunk in SAMPLE_CHUNKS:
        text = chunk["text"]
        ev = await embedder.embed_query(text)

        payload = dict(chunk)

        points.append(PointStruct(
            id=str(uuid.uuid4()),
            vector={DENSE_VECTOR_NAME: ev.dense},
            payload=payload,
        ))

    await client.upsert(collection_name=COLLECTION_NAME, points=points)
    logger.info("Seeded %d sample policy chunks into '%s'.", len(points), COLLECTION_NAME)
    return len(points)
