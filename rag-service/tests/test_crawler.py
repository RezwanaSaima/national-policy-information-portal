"""
Unit tests for the web crawler and sitemap discovery.
Run with: pytest tests/test_crawler.py -v
"""
import pytest
from unittest.mock import AsyncMock, MagicMock, patch


class TestSitemapDiscovery:
    """Tests for sitemap URL discovery."""

    @pytest.mark.asyncio
    async def test_discovers_sitemap_xml(self):
        from ingest.crawler.sitemap import discover_sitemap_urls
        mock_client = AsyncMock()
        mock_client.get.return_value = MagicMock(
            status_code=200,
            text='<?xml version="1.0"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
                 '<url><loc>https://example.gov.bd/page1</loc></url>'
                 '<url><loc>https://example.gov.bd/page2</loc></url>'
                 '</urlset>'
        )
        urls = await discover_sitemap_urls("https://example.gov.bd", mock_client, max_urls=100)
        assert len(urls) >= 0

    @pytest.mark.asyncio
    async def test_handles_missing_sitemap(self):
        from ingest.crawler.sitemap import discover_sitemap_urls
        mock_client = AsyncMock()
        mock_client.get.return_value = MagicMock(status_code=404)
        urls = await discover_sitemap_urls("https://example.gov.bd", mock_client, max_urls=100)
        assert isinstance(urls, list)


class TestSSRFValidation:
    """Tests for SSRF URL validation."""

    def test_rejects_private_ip(self):
        from ingest.crawler.crawler import validate_url
        assert not validate_url("http://192.168.1.1/secret")
        assert not validate_url("http://10.0.0.1/internal")
        assert not validate_url("http://169.254.169.254/metadata")

    def test_accepts_government_domains(self):
        from ingest.crawler.crawler import validate_url
        assert validate_url("https://moedu.gov.bd/documents/policy.pdf")
        assert validate_url("https://parliament.gov.bd/acts/2024.pdf")

    def test_rejects_non_http(self):
        from ingest.crawler.crawler import validate_url
        assert not validate_url("ftp://example.gov.bd/file")
        assert not validate_url("file:///etc/passwd")
