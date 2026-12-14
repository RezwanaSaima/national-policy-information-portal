from __future__ import annotations

import asyncio
import logging

from langchain_openai import ChatOpenAI
from langchain_core.messages import BaseMessage

from app.llm.base import LLMProvider, LLMResponse

logger = logging.getLogger(__name__)

DEEPSEEK_BASE_URL = "https://api.deepseek.com"
_LLM_TIMEOUT_S = 25.0


class DeepSeekProvider(LLMProvider):
    """DeepSeek implementation using OpenAI-compatible API via LangChain."""

    def __init__(self, api_key: str, model: str, temperature: float = 0.1, max_tokens: int = 1536, json_mode: bool = False):
        self._api_key = api_key
        self._model = model
        self._temperature = temperature
        self._max_tokens = max_tokens
        extra: dict = {}
        if json_mode:
            extra["model_kwargs"] = {"response_format": {"type": "json_object"}}
        self._client = ChatOpenAI(
            api_key=api_key,
            model=model,
            base_url=DEEPSEEK_BASE_URL,
            temperature=temperature,
            max_tokens=max_tokens,
            timeout=_LLM_TIMEOUT_S,
            **extra,
        )

    async def invoke(self, messages: list[BaseMessage]) -> LLMResponse:
        try:
            response = await asyncio.wait_for(
                self._client.ainvoke(messages),
                timeout=_LLM_TIMEOUT_S,
            )
        except asyncio.TimeoutError:
            logger.error("DeepSeek LLM call timed out after %.0fs", _LLM_TIMEOUT_S)
            raise
        return LLMResponse(
            content=str(response.content),
            model=self._model,
            provider=self.provider_name,
        )

    @property
    def model_name(self) -> str:
        return self._model

    @property
    def provider_name(self) -> str:
        return "deepseek"
