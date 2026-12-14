from __future__ import annotations

import logging

from langchain_core.messages import BaseMessage
from langchain_groq import ChatGroq

from app.llm.base import LLMProvider, LLMResponse

logger = logging.getLogger(__name__)


class GroqProvider(LLMProvider):
    """Groq implementation of LLMProvider using LangChain's ChatGroq."""

    def __init__(self, api_key: str, model: str, temperature: float = 0.1, max_tokens: int = 1536, json_mode: bool = False):
        self._api_key = api_key
        self._model = model
        self._temperature = temperature
        self._max_tokens = max_tokens
        extra: dict = {}
        if json_mode:
            extra["model_kwargs"] = {"response_format": {"type": "json_object"}}
        self._client = ChatGroq(
            api_key=api_key,
            model=model,
            temperature=temperature,
            max_tokens=max_tokens,
            **extra,
        )

    async def invoke(self, messages: list[BaseMessage]) -> LLMResponse:
        response = await self._client.ainvoke(messages)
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
        return "groq"
