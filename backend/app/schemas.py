from pydantic import BaseModel
from typing import Dict
from datetime import datetime
class Threshold(BaseModel):
    baseline: float
    warning: float
    critical: float

    class Config:
        from_attributes = True

class ThresholdResponse(BaseModel):
    ammonia: Threshold
    h2s: Threshold

    class Config:
        from_attributes = True

class ReadingCreate(BaseModel):
    ammonia_ppm: float
    h2s_ppm: float
    temperature: float
    humidity: float

    class Config:
        from_attributes = True

class Reading(BaseModel):
    id: int
    ammonia_ppm: float
    h2s_ppm: float
    temperature: float
    humidity: float

    class Config:
        from_attributes = True
        
class PredictRequest(BaseModel):
    temperature: float
    humidity: float
    
    class Config:
        from_attributes = True
