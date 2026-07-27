import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth.dependencies import get_current_user
from database.session import get_db
from models.report import Report
from models.user import User
from rag.chat_service import answer_question, get_chat_history
from rag.summary_service import generate_report_summary
from schemas.chat import (
    ChatHistoryItem,
    ChatRequest,
    ChatResponse,
    SourceChunk,
    SummaryRequest,
    SummaryResponse,
)
from utils.activity_logger import log_activity

router = APIRouter(tags=["Chat"])


@router.post("/chat", response_model=ChatResponse)
def chat(
    payload: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.report_id:
        report = (
            db.query(Report)
            .filter(Report.id == payload.report_id, Report.user_id == current_user.id)
            .first()
        )
        if not report:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")

    result = answer_question(
        db=db,
        user_id=current_user.id,
        question=payload.question,
        report_id=payload.report_id,
    )

    log_activity(db, current_user.id, "chat_question_asked")

    return ChatResponse(
        answer=result["answer"],
        sources=[SourceChunk(**s) for s in result["sources"]],
    )


@router.get("/chat/history", response_model=list[ChatHistoryItem])
def chat_history(
    report_id: uuid.UUID | None = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return get_chat_history(db, current_user.id, report_id)


@router.post("/summary", response_model=SummaryResponse)
def summary(
    payload: SummaryRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = (
        db.query(Report)
        .filter(Report.id == payload.report_id, Report.user_id == current_user.id)
        .first()
    )
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")

    result = generate_report_summary(current_user.id, payload.report_id)
    log_activity(db, current_user.id, f"summary_generated:{report.file_name}")
    return SummaryResponse(**result)
