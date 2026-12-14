"""
Unit tests for the agentic RAG pipeline nodes.
Run with: pytest tests/test_rag_pipeline.py -v
"""
import pytest
from unittest.mock import AsyncMock, MagicMock, patch


class TestDetectLanguage:
    """Tests for the language detection node."""

    @pytest.mark.asyncio
    async def test_english_query(self):
        from app.rag.nodes import detect_language
        state = {"query": "What is the minimum wage policy?", "language": "en"}
        result = await detect_language(state)
        assert result["detected_language"] == "en"

    @pytest.mark.asyncio
    async def test_bengali_query(self):
        from app.rag.nodes import detect_language
        state = {"query": "ন্যূনতম মজুরি নীতি কী?", "language": "both"}
        result = await detect_language(state)
        assert result["detected_language"] in ("bn", "mixed")

    @pytest.mark.asyncio
    async def test_empty_query_returns_language_field(self):
        from app.rag.nodes import detect_language
        state = {"query": "", "language": "en"}
        result = await detect_language(state)
        assert "detected_language" in result


class TestIdentifyMinistry:
    """Tests for ministry identification node (keyword-based)."""

    @pytest.mark.asyncio
    async def test_labour_keywords(self):
        from app.rag.nodes import identify_ministry
        state = {
            "query": "What is the minimum wage for garment workers?",
            "filters": {},
            "identified_ministry": None,
            "ministry_confidence": 0.0,
        }
        result = await identify_ministry(state)
        assert result.get("identified_ministry") == "mle"

    @pytest.mark.asyncio
    async def test_education_keywords(self):
        from app.rag.nodes import identify_ministry
        state = {
            "query": "national education curriculum policy for schools",
            "filters": {},
            "identified_ministry": None,
            "ministry_confidence": 0.0,
        }
        result = await identify_ministry(state)
        assert result.get("identified_ministry") == "moe"

    @pytest.mark.asyncio
    async def test_explicit_filter_wins(self):
        from app.rag.nodes import identify_ministry
        state = {
            "query": "education policy",
            "filters": {"ministryId": "mof"},
            "identified_ministry": "moe",
            "ministry_confidence": 0.95,
        }
        result = await identify_ministry(state)
        assert result.get("identified_ministry") == "mof"
        assert result.get("ministry_confidence") == 1.0


class TestRewriteQuery:
    """Tests for query reformulation node."""

    @pytest.mark.asyncio
    async def test_short_query_gets_context(self):
        from app.rag.nodes import rewrite_query
        state = {"query": "wage policy", "reformulated_query": "wage"}
        result = await rewrite_query(state)
        assert "bangladesh" in result["reformulated_query"].lower()

    @pytest.mark.asyncio
    async def test_empty_reformulated_falls_back_to_original(self):
        from app.rag.nodes import rewrite_query
        state = {"query": "education policy Bangladesh", "reformulated_query": ""}
        result = await rewrite_query(state)
        assert "education" in result["reformulated_query"].lower()


class TestGenerateAnswer:
    """Tests for the answer generation node."""

    @pytest.mark.asyncio
    async def test_no_docs_returns_fallback(self):
        from app.rag.nodes import generate_answer
        state = {
            "query": "test question",
            "relevant_docs": [],
            "detected_language": "en",
            "language": "en",
        }
        result = await generate_answer(state)
        assert "answer" in result
        assert result["answer"]

    @pytest.mark.asyncio
    async def test_result_has_required_keys(self):
        from app.rag.nodes import generate_answer
        state = {
            "query": "test question",
            "relevant_docs": [],
            "detected_language": "en",
            "language": "en",
        }
        result = await generate_answer(state)
        assert "sources" in result
        assert "key_points" in result
        assert "follow_ups" in result


class TestValidateCitations:
    """Tests for citation validation node."""

    @pytest.mark.asyncio
    async def test_counts_valid_citations(self):
        from app.rag.nodes import validate_citations
        state = {
            "answer": "According to [1], the wage is set at BDT 8000 [2].",
            "sources": [{"id": "s1"}, {"id": "s2"}],
        }
        result = await validate_citations(state)
        assert result["validated_citation_count"] == 2

    @pytest.mark.asyncio
    async def test_ignores_out_of_range(self):
        from app.rag.nodes import validate_citations
        state = {
            "answer": "Reference [5] is out of range.",
            "sources": [{"id": "s1"}],
        }
        result = await validate_citations(state)
        assert result["validated_citation_count"] == 0


class TestChunker:
    """Tests for the document chunker."""

    def test_chunk_splits_long_text(self):
        from ingest.chunker import chunk_text
        long_text = "This is a sentence. " * 200
        chunks = chunk_text(long_text, chunk_size=500, overlap=50)
        assert len(chunks) > 1
        for chunk in chunks:
            assert len(chunk) <= 600

    def test_chunk_short_text_returns_single_chunk(self):
        from ingest.chunker import chunk_text
        short_text = "Short policy text."
        chunks = chunk_text(short_text, chunk_size=500, overlap=50)
        assert len(chunks) == 1
        assert chunks[0] == short_text


class TestMetadata:
    """Tests for metadata extraction."""

    def test_extract_ministry_from_url(self):
        from ingest.metadata import extract_ministry_from_url
        url = "https://moedu.gov.bd/documents/policy.pdf"
        ministry = extract_ministry_from_url(url)
        assert ministry is not None

    def test_extract_date_from_filename(self):
        from ingest.metadata import extract_date_from_filename
        filename = "circular_2024_05_15.pdf"
        date = extract_date_from_filename(filename)
        assert date is not None
