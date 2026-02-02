from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector
from datetime import datetime
from twilio.rest import Client
import os
from dotenv import load_dotenv

load_dotenv()  # Load .env variables

app = Flask(__name__)
CORS(app)

# ---------- MYSQL CONFIG ----------
db_config = {
    "host": os.getenv("DB_HOST"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
    "database": os.getenv("DB_NAME")
}

# ---------- TWILIO CONFIG ----------
ACCOUNT_SID = os.getenv("TWILIO_ACCOUNT_SID")
AUTH_TOKEN = os.getenv("TWILIO_AUTH_TOKEN")
FROM_NUMBER = os.getenv("TWILIO_FROM_NUMBER")

client = Client(ACCOUNT_SID, AUTH_TOKEN)

# ---------- DB CONNECTION ----------
def get_db():
    return mysql.connector.connect(**db_config)

# ---------- SEND SMS ----------
def send_sms(phone, message):
    client.messages.create(
        body=message,
        from_=FROM_NUMBER,
        to=phone
    )

# ---------- REGISTER PATIENT ----------
@app.route("/register_patient", methods=["POST"])
def register_patient():
    data = request.json
    conn = get_db()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO patients 
        (patient_id, name, age, bed_number, doctor_phone, nurse_phone, family_phone)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
    """, (
        data["patient_id"],
        data["name"],
        data["age"],
        data["bed_number"],
        data["doctor_phone"],
        data["nurse_phone"],
        data["family_phone"]
    ))

    conn.commit()
    cur.close()
    conn.close()

    return jsonify({"message": "Patient registered successfully"})

# ---------- GET ALL PATIENTS ----------
@app.route("/patients", methods=["GET"])
def get_patients():
    conn = get_db()
    cur = conn.cursor(dictionary=True)

    cur.execute("SELECT * FROM patients")
    rows = cur.fetchall()

    cur.close()
    conn.close()

    return jsonify(rows)

# ---------- DELETE PATIENT ----------
@app.route("/patient/<patient_id>", methods=["DELETE"])
def delete_patient(patient_id):
    conn = get_db()
    cur = conn.cursor()

    cur.execute("DELETE FROM patients WHERE patient_id = %s", (patient_id,))
    conn.commit()

    cur.close()
    conn.close()

    return jsonify({"message": "Patient deleted"})

# ---------- RECEIVE DETECTION ALERT ----------
@app.route("/detect_alert", methods=["POST"])
def detect_alert():
    data = request.json
    patient_id = data["patient_id"]
    sign = data["sign"]

    conn = get_db()
    cur = conn.cursor(dictionary=True)

    cur.execute(
        "SELECT * FROM patients WHERE patient_id = %s",
        (patient_id,)
    )
    patient = cur.fetchone()

    if not patient:
        return jsonify({"error": "Patient not found"}), 404

    message = (
        f"🚨 SignSpeak Alert: Patient {patient['name']} "
        f"(Bed {patient['bed_number']}) is calling for {sign.upper()}."
    )

    if sign == "doctor":
        send_sms(patient["doctor_phone"], message)
    elif sign == "nurse":
        send_sms(patient["nurse_phone"], message)
    elif sign == "family":
        send_sms(patient["family_phone"], message)

    cur.execute("""
        INSERT INTO alerts (patient_id, sign, timestamp)
        VALUES (%s, %s, %s)
    """, (patient_id, sign, datetime.now()))

    conn.commit()
    cur.close()
    conn.close()

    return jsonify({"message": "Alert processed successfully"})

# ---------- GET ALERTS ----------
@app.route("/alerts", methods=["GET"])
def get_alerts():
    conn = get_db()
    cur = conn.cursor(dictionary=True)

    cur.execute("""
        SELECT alerts.id, alerts.patient_id, patients.name AS patient_name,
               patients.bed_number, alerts.sign, alerts.timestamp
        FROM alerts
        JOIN patients ON alerts.patient_id = patients.patient_id
        ORDER BY alerts.timestamp DESC
    """)
    rows = cur.fetchall()

    cur.close()
    conn.close()

    return jsonify(rows)

# ---------- LATEST DETECTION ----------
@app.route("/latest_detection", methods=["GET"])
def latest_detection():
    conn = get_db()
    cur = conn.cursor(dictionary=True)

    cur.execute("SELECT * FROM alerts ORDER BY timestamp DESC LIMIT 1")
    row = cur.fetchone()

    cur.close()
    conn.close()

    return jsonify(row if row else {})

# ---------- RUN ----------
if __name__ == "__main__":
    app.run(debug=True)
