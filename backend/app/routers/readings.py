# backend/routers/readings.py
import os
from datetime import datetime
from typing import List, Optional

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models, schemas
from .alerts import evaluate_alert


from ..routers.alerts import evaluate_alert

router = APIRouter(tags=["Readings"])


@router.post("/readings", response_model=schemas.Reading)
def create_reading(data: schemas.ReadingCreate, db: Session = Depends(get_db)):

    # Save reading to DB
    reading = models.SensorReading(**data.dict())
    db.add(reading)
    db.commit()
    db.refresh(reading)


    evaluate_alert(reading.id, db)
    return reading



@router.get("/readings")
def get_readings(db: Session = Depends(get_db)):
    return db.query(models.SensorReading).all()
