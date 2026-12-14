from __future__ import annotations

from typing import Literal, Optional, Any
from pydantic import BaseModel, Field


class SearchFilters(BaseModel):
    type: Optional[str] = None
    ministryId: Optional[str] = None
    dateFrom: Optional[str] = None
    dateTo: Optional[str] = None


class SearchRequest(BaseModel):
    q: str = Field(..., min_length=1, max_length=512, description="Search query (English or Bangla)")
    language: Literal["en", "bn", "both"] = "both"
    filters: Optional[SearchFilters] = None
    limit: int = Field(default=5, ge=1, le=20)
    offset: int = Field(default=0, ge=0)
    # Shorthand fields accepted from the frontend POST body
    ministry: Optional[str] = None
    category: Optional[str] = None


class SourceDocument(BaseModel):
    id: str
    title: str
    titleBn: Optional[str] = None
    excerpt: str
    section: Optional[str] = None
    page: Optional[int] = None
    chunkIndex: Optional[int] = None
    relevance: float
    ministry: Optional[str] = None
    ministryId: Optional[str] = None
    type: Optional[str] = None
    date: Optional[str] = None
    fileUrl: Optional[str] = None
    ministryUrl: Optional[str] = None


class SearchResponse(BaseModel):
    query: str
    answer: str
    key_points: list[str] = Field(default_factory=list)
    sources: list[SourceDocument]
    evidence_status: str = "insufficient"
    follow_ups: list[str] = Field(default_factory=list)
    total: int
    took: float  # milliseconds
