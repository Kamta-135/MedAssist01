import uuid

from sqlalchemy.orm import Session

from models.activity_log import ActivityLog


def log_activity(db: Session, user_id: uuid.UUID, action: str) -> None:
    """Writes a single audit-log entry. Never raises -- logging failures must not break the request."""
    try:
        entry = ActivityLog(user_id=user_id, action=action)
        db.add(entry)
        db.commit()
    except Exception:
        db.rollback()
