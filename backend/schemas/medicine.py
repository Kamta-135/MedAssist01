import uuid
from datetime import datetime
from typing import Optional
from pydantic import BaseModel


class MedicineCreate(BaseModel):
    name: str
    dosage: str
    frequency: str
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    notes: Optional[str] = None


class MedicineOut(BaseModel):
    id: uuid.UUID
    name: str
    dosage: str
    frequency: str
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    notes: Optional[str] = None
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True


class AppointmentCreate(BaseModel):
    doctor_name: str
    speciality: Optional[str] = None
    appointment_date: datetime
    location: Optional[str] = None
    notes: Optional[str] = None


class AppointmentOut(BaseModel):
    id: uuid.UUID
    doctor_name: str
    speciality: Optional[str] = None
    appointment_date: datetime
    location: Optional[str] = None
    notes: Optional[str] = None
    is_completed: bool
    created_at: datetime

    class Config:
        from_attributes = True
