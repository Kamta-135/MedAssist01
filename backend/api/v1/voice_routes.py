from fastapi import APIRouter, Depends, File, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel
from sqlalchemy.orm import Session

from auth.dependencies import get_current_user
from database.session import get_db
from models.user import User
from utils.activity_logger import log_activity
from voice.stt_service import transcribe_audio
from voice.tts_service import synthesize_speech

router = APIRouter(prefix="/voice", tags=["Voice"])


class TranscribeResponse(BaseModel):
    text: str


class SpeakRequest(BaseModel):
    text: str


@router.post("/transcribe", response_model=TranscribeResponse)
def transcribe(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    text = transcribe_audio(file)
    log_activity(db, current_user.id, "voice_transcribed")
    return TranscribeResponse(text=text)


@router.post("/speak")
def speak(
    payload: SpeakRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    audio_bytes = synthesize_speech(payload.text)
    log_activity(db, current_user.id, "voice_synthesized")
    return Response(content=audio_bytes, media_type="audio/mpeg")
