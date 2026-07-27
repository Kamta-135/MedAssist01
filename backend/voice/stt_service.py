"""
Speech-to-text. Default provider uses OpenAI's Whisper API (works regardless
of LLM_PROVIDER setting, since transcription is a separate capability).
"""
from io import BytesIO

from fastapi import HTTPException, UploadFile, status
from openai import OpenAI

from config import settings

_client = OpenAI(api_key=settings.OPENAI_API_KEY)


def transcribe_audio(file: UploadFile) -> str:
    if settings.STT_PROVIDER != "openai_whisper":
        raise HTTPException(
            status_code=status.HTTP_501_NOT_IMPLEMENTED,
            detail=f"STT provider '{settings.STT_PROVIDER}' not implemented",
        )

    audio_bytes = file.file.read()
    audio_buffer = BytesIO(audio_bytes)
    audio_buffer.name = file.filename or "audio.webm"

    try:
        transcript = _client.audio.transcriptions.create(
            model="whisper-1",
            file=audio_buffer,
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Transcription failed: {e}",
        )

    return transcript.text
