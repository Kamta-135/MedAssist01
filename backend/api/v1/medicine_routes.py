import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth.dependencies import get_current_user
from database.session import get_db
from models.medicine import Medicine
from models.appointment import Appointment
from models.user import User
from schemas.medicine import MedicineCreate, MedicineOut, AppointmentCreate, AppointmentOut
from utils.activity_logger import log_activity

router = APIRouter(tags=["Medicine & Appointments"])


# ─── MEDICINES ───────────────────────────────────────────────
@router.post("/medicines", response_model=MedicineOut, status_code=status.HTTP_201_CREATED)
def add_medicine(payload: MedicineCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    med = Medicine(user_id=current_user.id, **payload.model_dump())
    db.add(med)
    db.commit()
    db.refresh(med)
    log_activity(db, current_user.id, f"medicine_added:{med.name}")
    return med


@router.get("/medicines", response_model=list[MedicineOut])
def list_medicines(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Medicine).filter(Medicine.user_id == current_user.id).order_by(Medicine.created_at.desc()).all()


@router.delete("/medicines/{medicine_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_medicine(medicine_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    med = db.query(Medicine).filter(Medicine.id == medicine_id, Medicine.user_id == current_user.id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")
    db.delete(med)
    db.commit()
    return None


@router.patch("/medicines/{medicine_id}/toggle", response_model=MedicineOut)
def toggle_medicine(medicine_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    med = db.query(Medicine).filter(Medicine.id == medicine_id, Medicine.user_id == current_user.id).first()
    if not med:
        raise HTTPException(status_code=404, detail="Medicine not found")
    med.is_active = not med.is_active
    db.commit()
    db.refresh(med)
    return med


# ─── APPOINTMENTS ─────────────────────────────────────────────
@router.post("/appointments", response_model=AppointmentOut, status_code=status.HTTP_201_CREATED)
def add_appointment(payload: AppointmentCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    appt = Appointment(user_id=current_user.id, **payload.model_dump())
    db.add(appt)
    db.commit()
    db.refresh(appt)
    log_activity(db, current_user.id, f"appointment_added:{appt.doctor_name}")
    return appt


@router.get("/appointments", response_model=list[AppointmentOut])
def list_appointments(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.query(Appointment).filter(Appointment.user_id == current_user.id).order_by(Appointment.appointment_date.asc()).all()


@router.delete("/appointments/{appointment_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_appointment(appointment_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.user_id == current_user.id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    db.delete(appt)
    db.commit()
    return None


@router.patch("/appointments/{appointment_id}/complete", response_model=AppointmentOut)
def complete_appointment(appointment_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    appt = db.query(Appointment).filter(Appointment.id == appointment_id, Appointment.user_id == current_user.id).first()
    if not appt:
        raise HTTPException(status_code=404, detail="Appointment not found")
    appt.is_completed = True
    db.commit()
    db.refresh(appt)
    return appt
