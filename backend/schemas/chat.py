import uuid
from datetime import datetime
from typing import Optional

from pydantic import BaseModel


class ChatRequest(BaseModel):
    question: str
    report_id: Optional[uuid.UUID] = None  # if None, search across all of the user's reports


class SourceChunk(BaseModel):
    report_id: uuid.UUID
    file_name: str
    chunk_text: str
    score: float


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceChunk]


class ChatHistoryItem(BaseModel):
    id: uuid.UUID
    question: str
    answer: str
    timestamp: datetime
    report_id: Optional[uuid.UUID] = None

    class Config:
        from_attributes = True


class SummaryRequest(BaseModel):
    report_id: uuid.UUID


class SummaryResponse(BaseModel):
    key_findings: list[str]
    important_values: list[str]
    abnormal_values: list[str]
    plain_language_explanation: str
