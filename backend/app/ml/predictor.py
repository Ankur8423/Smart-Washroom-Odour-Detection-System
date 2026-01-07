import pickle
import pandas as pd
import os

MODEL_PATH = os.path.join(os.path.dirname(__file__), "model.pkl")

with open(MODEL_PATH, "rb") as f:
    ridge_model = pickle.load(f)


def normalize(value, max_value):
    """Normalize to 0–100 scale."""
    if value <= 0:
        return 0
    if value >= max_value:
        return 100
    return (value / max_value) * 100


def predict_thresholds(temp: float, hum: float):
    df = pd.DataFrame({"temperature": [temp], "humidity": [hum]})

  
    baseline_nh3, baseline_h2s = ridge_model.predict(df)[0]

    norm_nh3 = normalize(baseline_nh3, 5.0)       # NH₃ max ~ 5 ppm
    norm_h2s = normalize(baseline_h2s, 0.1)       # H₂S max ~ 0.1 ppm


    fused_baseline = (norm_nh3 * 0.5) + (norm_h2s * 0.5)


    score_moderate = fused_baseline * 1.5
    score_strong   = fused_baseline * 2.0


    score_moderate = min(100, score_moderate)
    score_strong   = min(100, score_strong)

    return {
        "baseline_fused": fused_baseline,
        "score_moderate": score_moderate,
        "score_strong": score_strong
    }
