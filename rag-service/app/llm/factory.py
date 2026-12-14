from __future__ import annotations

import logging

from app.llm.base import LLMProvider

logger = logging.getLogger(__name__)

_provider: LLMProvider | None = None
_analysis_provider: LLMProvider | None = None


def get_llm_provider() -> LLMProvider | None:
    global _provider
    if _provider is not None:
        return _provider

    from app.core.config import settings

    provider_name = settings.LLM_PROVIDER.lower()

    if provider_name == "groq":
        if not settings.GROQ_API_KEY:
            logger.warning("GROQ_API_KEY not set — LLM provider unavailable")
            return None
        from app.llm.groq_provider import GroqProvider
        _provider = GroqProvider(
            api_key=settings.GROQ_API_KEY,
            model=settings.GROQ_MODEL,
            temperature=0.1,
            max_tokens=2048,
            json_mode=True,
        )
        logger.info("LLM provider: GroqProvider (model=%s)", settings.GROQ_MODEL)

    elif provider_name == "deepseek":
        if not settings.DEEPSEEK_API_KEY:
            logger.warning("DEEPSEEK_API_KEY not set — LLM provider unavailable")
            return None
        from app.llm.deepseek_provider import DeepSeekProvider
        _provider = DeepSeekProvider(
            api_key=settings.DEEPSEEK_API_KEY,
            model=settings.DEEPSEEK_MODEL,
            temperature=0,
            max_tokens=2048,
            json_mode=True,
        )
        logger.info("LLM provider: DeepSeekProvider (model=%s)", settings.DEEPSEEK_MODEL)

    else:
        raise ValueError(f"Unsupported LLM_PROVIDER: {provider_name!r}. Supported: groq, deepseek")

    return _provider


def get_analysis_llm_provider() -> LLMProvider | None:
    global _analysis_provider
    if _analysis_provider is not None:
        return _analysis_provider

    from app.core.config import settings

    provider_name = settings.LLM_PROVIDER.lower()

    if provider_name == "groq":
        if not settings.GROQ_API_KEY:
            return None
        from app.llm.groq_provider import GroqProvider
        _analysis_provider = GroqProvider(
            api_key=settings.GROQ_API_KEY,
            model=settings.GROQ_ANALYSIS_MODEL,
            temperature=0.0,
            max_tokens=800,
        )
        logger.info("Analysis LLM: GroqProvider (model=%s)", settings.GROQ_ANALYSIS_MODEL)

    elif provider_name == "deepseek":
        if not settings.DEEPSEEK_API_KEY:
            return None
        from app.llm.deepseek_provider import DeepSeekProvider
        _analysis_provider = DeepSeekProvider(
            api_key=settings.DEEPSEEK_API_KEY,
            model=settings.DEEPSEEK_ANALYSIS_MODEL,
            temperature=0.0,
            max_tokens=800,
        )
        logger.info("Analysis LLM: DeepSeekProvider (model=%s)", settings.DEEPSEEK_ANALYSIS_MODEL)

    else:
        return None

    return _analysis_provider
