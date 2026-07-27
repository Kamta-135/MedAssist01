from sqlalchemy import func
from sqlalchemy.orm import Session

from models.activity_log import ActivityLog
from models.chat import Chat
from models.report import Report
from models.user import User


def get_all_users(db: Session) -> list[User]:
    return db.query(User).order_by(User.created_at.desc()).all()


def get_all_reports(db: Session) -> list[Report]:
    return db.query(Report).order_by(Report.upload_date.desc()).all()


def get_system_stats(db: Session) -> dict:
    return {
        "total_users": db.query(func.count(User.id)).scalar() or 0,
        "total_reports": db.query(func.count(Report.id)).scalar() or 0,
        "total_chats": db.query(func.count(Chat.id)).scalar() or 0,
    }


def get_activity_logs(db: Session, limit: int = 100) -> list[ActivityLog]:
    return db.query(ActivityLog).order_by(ActivityLog.timestamp.desc()).limit(limit).all()
