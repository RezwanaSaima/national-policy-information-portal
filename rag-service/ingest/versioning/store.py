"""
SQLite-backed crawl state store.

Tracks every URL that has been crawled: its content hash, HTTP cache headers,
Qdrant document_id, and chunk count.  Used by the change detector to decide
whether a URL is new, changed or unchanged on subsequent crawl runs.

Database location: rag-service/crawl_state.db (next to ingest_cli.py)
"""
from __future__ import annotations

import sqlite3
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Optional

DB_PATH = Path(__file__).parent.parent.parent / "crawl_state.db"

_CREATE_SQL = """
CREATE TABLE IF NOT EXISTS crawl_state (
    url             TEXT PRIMARY KEY,
    content_hash    TEXT NOT NULL,
    etag            TEXT,
    last_modified   TEXT,
    document_id     TEXT NOT NULL,
    ministry_id     TEXT NOT NULL,
    doc_type        TEXT NOT NULL DEFAULT 'policy',
    title           TEXT NOT NULL DEFAULT '',
    language        TEXT NOT NULL DEFAULT 'EN',
    chunk_count     INTEGER NOT NULL DEFAULT 0,
    crawled_at      TEXT NOT NULL,
    status          TEXT NOT NULL DEFAULT 'active'
);

CREATE INDEX IF NOT EXISTS idx_ministry ON crawl_state(ministry_id);
CREATE INDEX IF NOT EXISTS idx_status   ON crawl_state(status);
"""


@dataclass
class CrawlEntry:
    url: str
    content_hash: str
    document_id: str
    ministry_id: str
    doc_type: str
    title: str
    language: str
    chunk_count: int
    crawled_at: str
    status: str                   # active | deleted | failed
    etag: Optional[str] = None
    last_modified: Optional[str] = None


class CrawlStore:
    """Thread-safe SQLite wrapper for crawl state."""

    def __init__(self, db_path: Path = DB_PATH) -> None:
        self._db_path = db_path
        self._con = sqlite3.connect(str(db_path), check_same_thread=False)
        self._con.row_factory = sqlite3.Row
        self._con.executescript(_CREATE_SQL)
        self._con.commit()

    # ── reads ──────────────────────────────────────────────────────────────

    def get(self, url: str) -> Optional[CrawlEntry]:
        row = self._con.execute(
            "SELECT * FROM crawl_state WHERE url = ?", (url,)
        ).fetchone()
        return _row_to_entry(row) if row else None

    def get_by_ministry(self, ministry_id: str) -> list[CrawlEntry]:
        rows = self._con.execute(
            "SELECT * FROM crawl_state WHERE ministry_id = ? ORDER BY crawled_at DESC",
            (ministry_id,),
        ).fetchall()
        return [_row_to_entry(r) for r in rows]

    def get_all_active(self) -> list[CrawlEntry]:
        rows = self._con.execute(
            "SELECT * FROM crawl_state WHERE status = 'active'"
        ).fetchall()
        return [_row_to_entry(r) for r in rows]

    def summary(self) -> dict:
        """Return counts grouped by ministry and status."""
        rows = self._con.execute(
            """SELECT ministry_id, status, COUNT(*) as cnt, SUM(chunk_count) as chunks
               FROM crawl_state GROUP BY ministry_id, status"""
        ).fetchall()
        result: dict = {}
        for r in rows:
            mid = r["ministry_id"]
            if mid not in result:
                result[mid] = {}
            result[mid][r["status"]] = {"docs": r["cnt"], "chunks": r["chunks"] or 0}
        return result

    # ── writes ─────────────────────────────────────────────────────────────

    def upsert(self, entry: CrawlEntry) -> None:
        self._con.execute(
            """INSERT INTO crawl_state
               (url, content_hash, etag, last_modified, document_id,
                ministry_id, doc_type, title, language, chunk_count, crawled_at, status)
               VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
               ON CONFLICT(url) DO UPDATE SET
                 content_hash  = excluded.content_hash,
                 etag          = excluded.etag,
                 last_modified = excluded.last_modified,
                 document_id   = excluded.document_id,
                 doc_type      = excluded.doc_type,
                 title         = excluded.title,
                 language      = excluded.language,
                 chunk_count   = excluded.chunk_count,
                 crawled_at    = excluded.crawled_at,
                 status        = excluded.status""",
            (
                entry.url, entry.content_hash, entry.etag, entry.last_modified,
                entry.document_id, entry.ministry_id, entry.doc_type,
                entry.title, entry.language, entry.chunk_count,
                entry.crawled_at, entry.status,
            ),
        )
        self._con.commit()

    def mark_deleted(self, url: str) -> None:
        self._con.execute(
            "UPDATE crawl_state SET status = 'deleted' WHERE url = ?", (url,)
        )
        self._con.commit()

    def mark_failed(self, url: str) -> None:
        self._con.execute(
            "UPDATE crawl_state SET status = 'failed' WHERE url = ?", (url,)
        )
        self._con.commit()

    def delete_ministry(self, ministry_id: str) -> int:
        cur = self._con.execute(
            "DELETE FROM crawl_state WHERE ministry_id = ?", (ministry_id,)
        )
        self._con.commit()
        return cur.rowcount

    def close(self) -> None:
        self._con.close()


def _row_to_entry(row: sqlite3.Row) -> CrawlEntry:
    return CrawlEntry(
        url=row["url"],
        content_hash=row["content_hash"],
        etag=row["etag"],
        last_modified=row["last_modified"],
        document_id=row["document_id"],
        ministry_id=row["ministry_id"],
        doc_type=row["doc_type"],
        title=row["title"],
        language=row["language"],
        chunk_count=row["chunk_count"],
        crawled_at=row["crawled_at"],
        status=row["status"],
    )


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()
