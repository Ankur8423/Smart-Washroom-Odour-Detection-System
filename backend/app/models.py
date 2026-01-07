from sqlalchemy import Column, Integer, Float, String, DateTime
from sqlalchemy.sql import func
from .database import Base

class SensorReading(Base):
    __tablename__ = "sensor_readings"

    id = Column(Integer, primary_key=True, index=True)
    ammonia_ppm = Column(Float)
    h2s_ppm = Column(Float)
    temperature = Column(Float)
    humidity = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())