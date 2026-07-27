import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel

class HealthMetricCreate(BaseModel):
    metric_name: str
    value: float
    unit: str
    recorded_date: datetime
    notes: Optional[str] = None

class HealthMetricOut(BaseModel):
    id: uuid.UUID
    metric_name: str
    value: float
    unit: str
    recorded_date: datetime
    notes: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True
