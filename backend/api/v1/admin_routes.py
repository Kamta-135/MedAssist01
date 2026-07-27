from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from admin.admin_service import get_activity_logs, get_all_reports, get_all_users, get_system_stats
from auth.dependencies import require_admin
from database.session import get_db
from models.user import User
from schemas.admin import ActivityLogOut, AdminReportOut, SystemStats
from schemas.auth import UserOut

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/users", response_model=list[UserOut])
def list_users(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_all_users(db)


@router.get("/reports", response_model=list[AdminReportOut])
def list_all_reports(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_all_reports(db)


@router.get("/stats", response_model=SystemStats)
def system_stats(
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_system_stats(db)


@router.get("/logs", response_model=list[ActivityLogOut])
def activity_logs(
    limit: int = 100,
    _admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    return get_activity_logs(db, limit)
