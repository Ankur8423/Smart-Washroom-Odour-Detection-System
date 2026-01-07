import os
from dotenv import load_dotenv
from datetime import datetime
from typing import Optional, List

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..database import get_db
from .. import models
from ..ml.predictor import predict_thresholds  

from twilio.rest import Client
from sendgrid import SendGridAPIClient
from sendgrid.helpers.mail import Mail


router = APIRouter()

SUSTAIN_SECONDS = int(os.getenv("SUSTAIN_SECONDS", 10))


TWILIO_SID     = os.getenv("TWILIO_SID")
TWILIO_TOKEN   = os.getenv("TWILIO_TOKEN")
TWILIO_PHONE   = os.getenv("TWILIO_PHONE")
ALERT_PHONE    = os.getenv("ALERT_PHONE")
sms_client     = Client(TWILIO_SID, TWILIO_TOKEN) if TWILIO_SID else None

SENDGRID_API_KEY = os.getenv("SENDGRID_API_KEY")
FROM_EMAIL       = os.getenv("FROM_EMAIL")
ALERT_EMAIL      = os.getenv("ALERT_EMAIL")



fused_alert_state = {
    "above_since": None,
    "alert_sent": False,
    "last_level": 1
}


def normalize(value, max_value):
    """Normalize sensor reading to 0–100 scale."""
    if value <= 0:
        return 0
    if value >= max_value:
        return 100
    return (value / max_value) * 100



def compute_fused_score(nh3, h2s):
    norm_nh3 = normalize(nh3, 5.0)     # NH3 range
    norm_h2s = normalize(h2s, 0.1)     # H2S range
    return (norm_nh3 * 0.5) + (norm_h2s * 0.5)



def check_fused_sustained(score, thr_moderate, thr_strong, now: datetime):

    state = fused_alert_state

    # Determine odor level
    if score >= thr_strong:
        level = 3  # Strong
    elif score >= thr_moderate:
        level = 2  # Moderate
    else:
        # Reset state if below moderate
        state["above_since"] = None
        state["alert_sent"] = False
        state["last_level"] = 1
        return None

    # First time crossing threshold
    if state["above_since"] is None:
        state["above_since"] = now
        state["last_level"] = level
        return None

    # Check sustained condition
    elapsed = (now - state["above_since"]).total_seconds()

    if elapsed >= SUSTAIN_SECONDS and not state["alert_sent"]:
        state["alert_sent"] = True
        state["last_level"] = level

        if level == 3:
            return {
                "level": 3,
                "message": f"🚨 Level-3 STRONG Odour! Fused score={score:.2f}. Immediate cleaning needed!"
            }
        elif level == 2:
            return {
                "level": 2,
                "message": f"⚠️ Level-2 MODERATE odour detected (score={score:.2f}). Please attend soon."
            }

    return None

def send_sms(message: str):
    if not sms_client:
        print("❌ SMS client not configured")
        return

    try:
        response = sms_client.messages.create(
            body=message,
            from_=TWILIO_PHONE,
            to=ALERT_PHONE
        )
        print("📩 SMS Sent:", response.sid)
    except Exception as e:
        print("❌ SMS ERROR:", e)


def send_email(subject: str, message: str):
    if not SENDGRID_API_KEY:
        print("❌ Email client not configured")
        return

    mail = Mail(
        from_email=FROM_EMAIL,
        to_emails=ALERT_EMAIL,
        subject=subject,
        plain_text_content=message
    )
    sg = SendGridAPIClient(SENDGRID_API_KEY)

    try:
        sg.send(mail)
        print("📧 Email sent")
    except Exception as e:
        print("❌ EMAIL ERROR:", e)


@router.post("/alerts/evaluate/{reading_id}", tags=["Alerts"])
def evaluate_alert(reading_id: int, db: Session = Depends(get_db)):

    reading: models.SensorReading = db.query(models.SensorReading).get(reading_id)
    if not reading:
        return {"status": "reading not found"}

    thresholds = predict_thresholds(reading.temperature, reading.humidity)

    now = datetime.utcnow()

    fused_score = compute_fused_score(reading.ammonia_ppm, reading.h2s_ppm)


    fused_msg = check_fused_sustained(
        fused_score,
        thresholds["score_moderate"],
        thresholds["score_strong"],
        now
    )

    if fused_msg:
        full_message = (
            "🚽 Washroom Odour Alert\n\n"
            f"{fused_msg['message']}\n"
            f"NH₃={reading.ammonia_ppm:.2f} ppm, H₂S={reading.h2s_ppm:.2f} ppm\n"
        )

        send_sms(full_message)
        send_email("Washroom Odour Alert", full_message)

        return {"alert": True, "level": fused_msg["level"], "message": fused_msg["message"]}

    return {"alert": False, "level": 1, "message": "Good"}
