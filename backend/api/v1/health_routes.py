import uuid
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from auth.dependencies import get_current_user
from database.session import get_db
from models.health_metric import HealthMetric
from models.user import User
from schemas.health_metric import HealthMetricCreate, HealthMetricOut

router = APIRouter(prefix="/health-metrics", tags=["Health Metrics"])

@router.post("", response_model=HealthMetricOut, status_code=status.HTTP_201_CREATED)
def add_metric(payload: HealthMetricCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    metric = HealthMetric(user_id=current_user.id, **payload.model_dump())
    db.add(metric)
    db.commit()
    db.refresh(metric)
    return metric

@router.get("", response_model=list[HealthMetricOut])
def list_metrics(metric_name: str = None, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    query = db.query(HealthMetric).filter(HealthMetric.user_id == current_user.id)
    if metric_name:
        query = query.filter(HealthMetric.metric_name == metric_name)
    return query.order_by(HealthMetric.recorded_date.asc()).all()

@router.get("/names", response_model=list[str])
def list_metric_names(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    results = db.query(HealthMetric.metric_name).filter(HealthMetric.user_id == current_user.id).distinct().all()
    return [r[0] for r in results]

@router.delete("/{metric_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_metric(metric_id: uuid.UUID, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    metric = db.query(HealthMetric).filter(HealthMetric.id == metric_id, HealthMetric.user_id == current_user.id).first()
    if not metric:
        raise HTTPException(status_code=404, detail="Metric not found")
    db.delete(metric)
    db.commit()
    return None
