"""
Pytest fixtures for the NPIP RAG service test suite.

Adds the rag-service root to sys.path so tests can import from
`app`, `ingest`, and `workers` without installing the package.
"""
import os
import sys
import pytest
from unittest.mock import AsyncMock, MagicMock

# Make sure `app`, `ingest`, `workers` are importable
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))


@pytest.fixture
def mock_qdrant_client():
    client = MagicMock()
    client.search = AsyncMock(return_value=[])
    client.upsert = AsyncMock(return_value=None)
    client.delete = AsyncMock(return_value=None)
    return client


@pytest.fixture
def mock_llm_provider():
    from app.llm.base import LLMResponse
    provider = MagicMock()
    provider.invoke = AsyncMock(
        return_value=LLMResponse(
            content="This is a test answer from the mock LLM.",
            model="mock-model",
            usage={"input_tokens": 10, "output_tokens": 20},
        )
    )
    provider.model_name = "mock-model"
    provider.provider_name = "mock"
    return provider


@pytest.fixture
def sample_rag_state():
    return {
        "query": "What is the National Education Policy?",
        "language": "en",
        "retrieved_chunks": [
            {
                "id": "doc-001",
                "text": "The National Education Policy 2010 aims to achieve universal education.",
                "metadata": {
                    "source_url":  "https://moedu.gov.bd/nep2010.pdf",
                    "ministry":    "Ministry of Education",
                    "doc_type":    "policy",
                    "language":    "en",
                },
                "score": 0.91,
            }
        ],
        "answer":  None,
        "sources": [],
    }


@pytest.fixture
def sample_document_text():
    return (
        "National Land Policy, 2023. "
        "Chapter 1: Introduction. "
        "The Government of Bangladesh recognizes land as a fundamental resource. "
        "This policy aims to ensure equitable access to land for all citizens. " * 50
    )
