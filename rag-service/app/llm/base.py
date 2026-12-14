from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass

from langchain_core.messages import BaseMessage


@dataclass
class LLMResponse:
    content: str
    model: str
    provider: str


class LLMProvider(ABC):
    """Abstract LLM provider. Swap implementations via config without touching RAG nodes."""

    @abstractmethod
    async def invoke(self, messages: list[BaseMessage]) -> LLMResponse:
        """Send messages and return a response."""

    @property
    @abstractmethod
    def model_name(self) -> str:
        """Return the configured model identifier."""

    @property
    @abstractmethod
    def provider_name(self) -> str:
        """Return the provider name (e.g. 'groq')."""
