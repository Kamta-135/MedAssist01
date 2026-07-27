from functools import lru_cache
from config import settings
from services.llm.base import BaseLLMProvider


@lru_cache
def get_llm_provider() -> BaseLLMProvider:
    # Always use GeminiProvider (which is actually Groq inside)
    from services.llm.gemini_provider import GeminiProvider
    return GeminiProvider()
