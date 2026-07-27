"""
Text-to-speech. Returns raw audio bytes (mp3) that the route streams back to the client.
"""
from fastapi import HTTPException, status
from openai import OpenAI

from config import settings

_client = OpenAI(api_key=settings.OPENAI_API_KEY)


def synthesize_speech(text: str) -> bytes:
    if settings.TTS_PROVIDER != "openai_tts":
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=f"TTS provider '{settings.TTS_PROVIDER}' not implemented",
        )

    try:
        response = _client.audio.speech.create(
            model=settings.OPENAI_TTS_MODEL,
            voice=settings.OPENAI_TTS_VOICE,
            input=text,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Speech synthesis failed: {e}",
        )

    return response.content
