import uuid

from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Query, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session

from auth.dependencies import get_current_user
from database.session import get_db
from models.report import Report
from models.user import User
from rag.ingestion_service import delete_report, ingest_report
from schemas.report import ReportListResponse, ReportOut
from utils.activity_logger import log_activity

router = APIRouter(prefix="/reports", tags=["Reports"])


@router.post("/upload", response_model=ReportOut, status_code=status.HTTP_201_CREATED)
def upload_report(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = ingest_report(db, current_user.id, file)
    log_activity(db, current_user.id, f"report_uploaded:{report.file_name}")
    return report


@router.get("", response_model=ReportListResponse)
def list_reports(
    search: str | None = Query(default=None, description="Filter by filename substring"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Report).filter(Report.user_id == current_user.id)
    if search:
        query = query.filter(Report.file_name.ilike(f"%{search}%"))

    reports = query.order_by(Report.upload_date.desc()).all()
    return ReportListResponse(reports=reports, total=len(reports))


@router.get("/{report_id}", response_model=ReportOut)
def get_report(
    report_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = _get_owned_report_or_404(db, report_id, current_user.id)
    return report


@router.get("/{report_id}/download")
def download_report(
    report_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = _get_owned_report_or_404(db, report_id, current_user.id)
    return FileResponse(path=report.file_path, filename=report.file_name, media_type="application/pdf")


@router.delete("/{report_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_report_route(
    report_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = _get_owned_report_or_404(db, report_id, current_user.id)
    delete_report(db, report)
    log_activity(db, current_user.id, f"report_deleted:{report.file_name}")
    return None


def _get_owned_report_or_404(db: Session, report_id: uuid.UUID, user_id: uuid.UUID) -> Report:
    report = db.query(Report).filter(Report.id == report_id, Report.user_id == user_id).first()
    if not report:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Report not found")
    return report
