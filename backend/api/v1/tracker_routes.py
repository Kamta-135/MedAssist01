import uuid
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth.dependencies import get_current_user
from database.session import get_db
from models.medicine import Medicine
from models.appointment import Appointment
from models.user import User
from schemas.medicine import (
    MedicineCreate, MedicineOut, MedicineUpdate,
    AppointmentCreate, AppointmentOut, AppointmentUpdate,
)
from utils.activity_logger import log_activity

router = APIRouter(tags=["Health Tracker"])


# ─── MEDICINES ───────────────────────────────────────────────────────────────

@router.post("/medicines", response_model=MedicineOut, status_code=status.HTTP_201_CREATED)
def add_medicine(
    payload: MedicineCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    medicine = Medicine(user_id=current_user.id, **payload.model_dump())
    db.add(medicine)
    db.commit()
    db.refresh(medicine)
    log_activity(db, current_user.id, f"medicine_added:{medicine.name}")
    return medicine


@router.get("/medicines", response_model=list[MedicineOut])
def list_medicines(
    active_only: bool = True,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    query = db.query(Medicine).filter(Medicine.user_id == current_user.id)
    if active_only:
        query = query.filter(Medicine.is_active == True)
    return query.order_by(Medicine.created_at.desc()).all()


@router.put("/medicines/{medicine_id}", response_model=MedicineOut)
def update_medicine(
    medicine_id: uuid.UUID,
    payload: MedicineUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    medicine = db.query(Medicine).filter(
        Medicine.id == medicine_id, Medicine.user_id == current_user.id
    ).first()
    if not medicine:
        raise HTTPException(status_code=404, detail="Medicine not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(medicine, field, value)
    db.commit()
    db.refresh(medicine)
    return medicine


@router.delete("/medicines/{medicine_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_medicine(
    medicine_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    medicine = db.query(Medicine).filter(
        Medicine.id == medicine_id, Medicine.user_id == current_user.id
    ).first()
    if not medicine:
        raise HTTPException(status_code=404, detail="Medicine not found")
    db.delete(medicine)
    db.commit()
    return None


# ─── APPOINTMENTS ─────────────────────────────────────────────────────────────

@router.post("/appointments", response_model=AppointmentOut, status_code=status.HTTP_201_CREATED)
def add_appointment(
    payload: AppointmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = Appointment(user_id=current_user.id, **payload.model_dump())
    db.add(appointment)
    db.commit()
    db.refresh(appointment)
    log_activity(db, current_user.id, f"appointment_added:{appointment.title}")
    return appointment


@router.get("/appointments", response_model=list[AppointmentOut])
def list_appointments(
    upcoming_only: bool = False,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    from datetime import datetime, timezone
    query = db.query(Appointment).filter(Appointment.user_id == current_user.id)
    if upcoming_only:
        query = query.filter(
            Appointment.appointment_date >= datetime.now(timezone.utc),
            Appointment.is_completed == False,
        )
    return query.order_by(Appointment.appointment_date.asc()).all()


@router.put("/appointments/{appointment_id}", response_model=AppointmentOut)
def update_appointment(
    appointment_id: uuid.UUID,
    payload: AppointmentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id, Appointment.user_id == current_user.id
    ).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")

    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(appointment, field, value)
    db.commit()
    db.refresh(appointment)
    return appointment


@router.delete("/appointments/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_appointment(
    appointment_id: uuid.UUID,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    appointment = db.query(Appointment).filter(
        Appointment.id == appointment_id, Appointment.user_id == current_user.id
    ).first()
    if not appointment:
        raise HTTPException(status_code=404, detail="Appointment not found")
    db.delete(appointment)
    db.commit()
    return None
