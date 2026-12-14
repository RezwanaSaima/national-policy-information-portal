"""
Change detection and Qdrant synchronisation.

For every crawled document the detector decides one of four actions:

  NEW      — URL not seen before → ingest
  CHANGED  — content hash differs → delete old Qdrant points, re-ingest
  UNCHANGED — same hash → skip (no Qdrant work needed)
  FAILED   — could not parse / empty content → log and skip

After ingestion the store is updated so the next crawl run can detect
further changes correctly.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass
from enum import Enum
from typing import Optional

from qdrant_client import QdrantClient
from qdrant_client.models import FieldCondition, Filter, MatchValue

from ingest.collection import COLLECTION_NAME
from ingest.crawler.crawler import CrawledDocument
from ingest.versioning.store import CrawlEntry, CrawlStore, now_iso

logger = logging.getLogger(__name__)


class Action(str, Enum):
    NEW = "new"
    CHANGED = "changed"
    UNCHANGED = "unchanged"
    FAILED = "failed"


@dataclass
class DetectionResult:
    action: Action
    doc: CrawledDocument
    previous_entry: Optional[CrawlEntry] = None


def detect(doc: CrawledDocument, store: CrawlStore) -> DetectionResult:
    """Classify a crawled document as NEW / CHANGED / UNCHANGED."""
    if not doc.content or len(doc.content.strip()) < 100:
        return DetectionResult(action=Action.FAILED, doc=doc)

    existing = store.get(doc.url)

    if existing is None:
        return DetectionResult(action=Action.NEW, doc=doc)

    if existing.content_hash == doc.content_hash:
        return DetectionResult(action=Action.UNCHANGED, doc=doc, previous_entry=existing)

    return DetectionResult(action=Action.CHANGED, doc=doc, previous_entry=existing)


def delete_document_from_qdrant(document_id: str, client: QdrantClient) -> int:
    """
    Delete all Qdrant points for a given document_id.
    Returns the number of deleted points (approximate — Qdrant does not report exact count).
    """
    try:
        client.delete(
            collection_name=COLLECTION_NAME,
            points_selector=Filter(
                must=[
                    FieldCondition(
                        key="document_id",
                        match=MatchValue(value=document_id),
                    )
                ]
            ),
        )
        logger.info("Deleted Qdrant points for document_id=%s", document_id)
        return 1
    except Exception as exc:
        logger.error("Failed to delete document_id=%s from Qdrant: %s", document_id, exc)
        return 0


def commit_ingestion(
    doc: CrawledDocument,
    chunk_count: int,
    store: CrawlStore,
    result: DetectionResult,
) -> None:
    """Write / update the CrawlStore entry after successful ingestion."""
    entry = CrawlEntry(
        url=doc.url,
        content_hash=doc.content_hash,
        etag=doc.etag,
        last_modified=doc.last_modified,
        document_id=doc.document_id,
        ministry_id=doc.ministry_id,
        doc_type=doc.doc_type,
        title=doc.title,
        language=doc.language,
        chunk_count=chunk_count,
        crawled_at=now_iso(),
        status="active",
    )
    store.upsert(entry)
    logger.info(
        "[%s] %s %s — %d chunks stored.",
        result.action.value.upper(), doc.ministry_id, doc.url[:80], chunk_count,
    )
