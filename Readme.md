# 🚻 Smart Washroom Odour Detection System

A real-time IoT-based odour monitoring system that detects unsafe gas levels in washrooms and provides intelligent alerts using machine learning–driven threshold prediction.

---

## 📌 Overview
The Smart Washroom Odour Detection System continuously monitors harmful gases such as **ammonia (NH₃)** and **hydrogen sulfide (H₂S)** along with environmental parameters like temperature and humidity.  
It visualizes sensor data on a web dashboard and sends alerts when gas levels exceed safe limits for a sustained duration.

---

## ✨ Key Features
- Real-time monitoring of **ammonia and hydrogen sulfide**
- Temperature and humidity sensing for environmental context
- Machine Learning–based **dynamic threshold prediction**
- Sustained-threshold detection to reduce false alerts
- SMS and Email alerts for unsafe conditions
- Interactive dashboard for live and historical data visualization

---

## 🧠 Machine Learning
- Uses **Ridge Regression** to predict adaptive odour thresholds
- Considers environmental factors (temperature, humidity)
- Improves accuracy over static threshold-based systems

---

## 🏗 System Architecture
1. **ESP32** collects sensor data from MQ-136/137 and DHT11
2. Data is sent to a **FastAPI backend**
3. Backend processes and stores data in **PostgreSQL**
4. ML model predicts dynamic thresholds
5. Alerts are triggered if unsafe levels persist
6. Frontend dashboard displays real-time and historical data

---

## 🖥 Frontend
- Built with **React** and **Refine**
- Responsive dashboard
- Real-time charts and analytics
- Clean and user-friendly UI

---

## ⚙️ Backend
- **FastAPI** for high-performance REST APIs
- Sensor data ingestion and validation
- ML-based threshold evaluation
- Alerting system (SMS / Email)
- PostgreSQL time-series data storage

---

## 🛠 Tech Stack
- **Frontend:** React, Refine
- **Backend:** FastAPI, Python
- **Database:** PostgreSQL
- **Hardware:** ESP32, MQ-136, MQ-137, DHT11
- **ML:** Ridge Regression
- **Tools:** Arduino IDE

---

## 🚀 Use Cases
- Public washrooms
- Smart buildings
- Airports & malls
- Hospitals
- Railway stations

---

## 📦 Installation & Setup (High-Level)
1. Flash ESP32 using Arduino IDE
2. Start FastAPI backend
3. Configure PostgreSQL database
4. Run React frontend
5. Connect sensors and begin monitoring

---

## 🔮 Future Enhancements
- Cloud deployment
- Mobile app integration
- More gas sensors
- Predictive maintenance alerts
- Role-based access for dashboard

---
