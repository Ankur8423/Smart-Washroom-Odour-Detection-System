from fastapi import APIRouter
from ..ml.predictor import predict_thresholds
from .. import schemas

router = APIRouter()

@router.post("/predict", tags=["Predict"])
def predict_threshold_route(data: schemas.PredictRequest):


    thresholds = predict_thresholds(data.temperature, data.humidity)

    return {
        "score_moderate": round(thresholds["score_moderate"], 2),
        "score_strong": round(thresholds["score_strong"], 2)
    }
