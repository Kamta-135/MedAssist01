"""
Abstract interface all LLM providers must implement.
This is the seam that makes LLM_PROVIDER=openai|gemini a one-line env switch
everywhere else in the codebase (RAG, chat, summary, voice).
"""
from abc import ABC, abstractmethod


class BaseLLMProvider(ABC):
    @abstractmethod
    def embed_texts(self, texts: list[str]) -> list[list[float]]:
        """Embed a batch of texts. Returns one vector per input text."""
        raise NotImplementedError

    @abstractmethod
    def embed_query(self, text: str) -> list[float]:
        """Embed a single query string (used at retrieval time)."""
        raise NotImplementedError

    @abstractmethod
    def chat_completion(self, system_prompt: str, user_prompt: str, temperature: float = 0.3) -> str:
        """Single-turn completion given a system prompt and user prompt. Returns plain text."""
        raise NotImplementedError
