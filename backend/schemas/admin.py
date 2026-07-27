import uuid
from datetime import datetime

from pydantic import BaseModel

from schemas.report import ReportOut
from schemas.auth import UserOut


class SystemStats(BaseModel):
    total_users: int
    total_reports: int
    total_chats: int


class ActivityLogOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    action: str
    timestamp: datetime

    class Config:
        from_attributes = True


class AdminReportOut(ReportOut):
    user_id: uuid.UUID
