# import cv2
# import mediapipe as mp
# import numpy as np
# import time
# import requests
# import os
# from tensorflow.keras.models import load_model
# from dotenv import load_dotenv

# load_dotenv()

# # ================= CONFIG =================
# CONF_THRESHOLD = 0.6
# ALERT_COOLDOWN = 30

# CLASSES = ["doctor", "nurse", "family", "none"]
# BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000/detect_alert")

# FRAME_W, FRAME_H = 640, 480

# # ---------- Load Model ----------
# model = load_model("model_landmarks.keras")

# # ---------- MediaPipe ----------
# mp_hands = mp.solutions.hands
# hands = mp_hands.Hands(
#     static_image_mode=False,
#     max_num_hands=6,
#     min_detection_confidence=0.6,
#     min_tracking_confidence=0.6
# )

# # ---------- State ----------
# last_alert_time = {"P001": 0, "P002": 0}

# patient_state = {
#     "P001": {"label": "none", "confidence": 0},
#     "P002": {"label": "none", "confidence": 0}
# }

# # ---------- Helpers ----------
# def normalize_landmarks(landmarks):
#     """
#     Make hand position-invariant:
#     - center at (0,0)
#     - scale to unit size
#     """
#     coords = np.array(landmarks).reshape(-1, 2)
#     center = coords.mean(axis=0)
#     coords -= center
#     scale = np.max(np.linalg.norm(coords, axis=1))
#     if scale > 0:
#         coords /= scale
#     return coords.flatten()

# def send_alert(patient_id, label):
#     try:
#         requests.post(
#             BACKEND_URL,
#             json={"patient_id": patient_id, "sign": label},
#             timeout=3
#         )
#         print(f"🚨 Alert sent → {patient_id} : {label}")
#     except:
#         print("❌ Backend unreachable")

# # ---------- Window ----------
# WINDOW_NAME = "SignSpeak – Two Patient Mode"
# cv2.namedWindow(WINDOW_NAME, cv2.WINDOW_NORMAL)
# cv2.resizeWindow(WINDOW_NAME, 1000, 600)

# # ---------- Camera ----------
# cap = cv2.VideoCapture(0)
# print("📷 Detection Started (ESC to exit)")
# print("ℹ️ Position-normalized landmarks (P1 = P2 symmetry)")

# while True:
#     ret, frame = cap.read()
#     if not ret:
#         break

#     frame = cv2.flip(frame, 1)
#     frame = cv2.resize(frame, (FRAME_W, FRAME_H))
#     img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
#     result = hands.process(img_rgb)

#     # Reset state
#     for pid in patient_state:
#         patient_state[pid]["label"] = "none"
#         patient_state[pid]["confidence"] = 0

#     hand_data = []

#     # ---------- Collect hands ----------
#     if result.multi_hand_landmarks:
#         for lm in result.multi_hand_landmarks:
#             raw = []
#             xs, ys = [], []

#             for p in lm.landmark:
#                 raw.extend([p.x, p.y])
#                 xs.append(p.x)
#                 ys.append(p.y)

#             cx = int(np.mean(xs) * FRAME_W)
#             cy = int(np.mean(ys) * FRAME_H)

#             norm_features = normalize_landmarks(raw)

#             preds = model.predict(
#                 norm_features.reshape(1, -1),
#                 verbose=0
#             )[0]

#             idx = int(np.argmax(preds))
#             label = CLASSES[idx]
#             confidence = float(preds[idx])

#             hand_data.append({
#                 "center": (cx, cy),
#                 "label": label,
#                 "confidence": confidence
#             })

#     # ---------- Sort LEFT → RIGHT ----------
#     hand_data.sort(key=lambda h: h["center"][0])

#     assignments = {
#         "P001": hand_data[0] if len(hand_data) >= 1 else None,
#         "P002": hand_data[1] if len(hand_data) >= 2 else None
#     }

#     # ---------- Same logic for both ----------
#     for pid, hand in assignments.items():
#         if not hand:
#             continue

#         patient_state[pid]["label"] = hand["label"]
#         patient_state[pid]["confidence"] = hand["confidence"]

#         now = time.time()
#         if (
#             hand["label"] != "none"
#             and hand["confidence"] >= CONF_THRESHOLD
#             and now - last_alert_time[pid] > ALERT_COOLDOWN
#         ):
#             send_alert(pid, hand["label"])
#             last_alert_time[pid] = now

#         cv2.circle(frame, hand["center"], 8, (0, 0, 255), -1)

#     # ---------- UI ----------
#     mid_x = FRAME_W // 2
#     cv2.line(frame, (mid_x, 0), (mid_x, FRAME_H), (255, 0, 0), 2)

#     cv2.putText(
#         frame,
#         f"P001: {patient_state['P001']['label'].upper()}",
#         (20, FRAME_H - 30),
#         cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2
#     )

#     cv2.putText(
#         frame,
#         f"P002: {patient_state['P002']['label'].upper()}",
#         (mid_x + 20, FRAME_H - 30),
#         cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2
#     )

#     cv2.imshow(WINDOW_NAME, frame)

#     if cv2.waitKey(1) & 0xFF == 27:
#         break

# cap.release()
# cv2.destroyAllWindows()






import cv2
import mediapipe as mp
import numpy as np
import time
import requests
import os
from tensorflow.keras.models import load_model
from dotenv import load_dotenv

load_dotenv()

# ================= CONFIG =================
ALERT_INTERVAL = 30          # global alert interval
CONF_THRESHOLD = 0.6
SAME_PERSON_DIST = 120       # pixels to merge two hands of same person

CLASSES = ["doctor", "nurse", "family", "none"]
BACKEND_URL = os.getenv("BACKEND_URL", "http://localhost:5000/detect_alert")

FRAME_W, FRAME_H = 640, 480
MID_X = FRAME_W // 2

# ---------- Load Model ----------
model = load_model("model_landmarks.keras")

# ---------- MediaPipe ----------
mp_hands = mp.solutions.hands
hands = mp_hands.Hands(
    static_image_mode=False,
    max_num_hands=6,
    min_detection_confidence=0.6,
    min_tracking_confidence=0.6
)

# ---------- Global Alert Timer ----------
last_global_alert_time = 0

# ---------- Patient State ----------
patient_state = {
    "P001": {"label": "none", "confidence": 0, "center": None},
    "P002": {"label": "none", "confidence": 0, "center": None}
}

# ---------- Helpers ----------
def normalize_landmarks(flat):
    coords = np.array(flat).reshape(-1, 2)
    center = coords.mean(axis=0)
    coords -= center
    scale = np.max(np.linalg.norm(coords, axis=1))
    if scale > 0:
        coords /= scale
    return coords.flatten()

def merge_same_person(hands):
    merged = []
    for h in hands:
        if not merged:
            merged.append(h)
            continue
        dist = np.linalg.norm(
            np.array(h["center"]) - np.array(merged[-1]["center"])
        )
        if dist > SAME_PERSON_DIST:
            merged.append(h)
    return merged

def send_alert(pid, label):
    try:
        requests.post(
            BACKEND_URL,
            json={"patient_id": pid, "sign": label},
            timeout=3
        )
        print(f"🚨 Alert sent → {pid} : {label}")
    except:
        print("❌ Backend unreachable")

# ---------- Window ----------
WINDOW_NAME = "SignSpeak – Two Patient Mode"
cv2.namedWindow(WINDOW_NAME, cv2.WINDOW_NORMAL)
cv2.resizeWindow(WINDOW_NAME, 1000, 600)

# ---------- Camera ----------
cap = cv2.VideoCapture(0)
print("📷 Detection started")
print("✔ Single hand assigned based on screen side")
print("✔ Global 30s alert interval")

while True:
    ret, frame = cap.read()
    if not ret:
        break

    frame = cv2.flip(frame, 1)
    frame = cv2.resize(frame, (FRAME_W, FRAME_H))
    img_rgb = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
    result = hands.process(img_rgb)

    detected = []

    # ---------- Detect hands ----------
    if result.multi_hand_landmarks:
        for lm in result.multi_hand_landmarks:
            raw, xs, ys = [], [], []
            for p in lm.landmark:
                raw.extend([p.x, p.y])
                xs.append(p.x)
                ys.append(p.y)

            cx = int(np.mean(xs) * FRAME_W)
            cy = int(np.mean(ys) * FRAME_H)

            features = normalize_landmarks(raw)
            preds = model.predict(features.reshape(1, -1), verbose=0)[0]

            idx = int(np.argmax(preds))
            detected.append({
                "center": (cx, cy),
                "label": CLASSES[idx],
                "confidence": float(preds[idx])
            })

    # ---------- Sort & merge same-person hands ----------
    detected.sort(key=lambda h: h["center"][0])
    persons = merge_same_person(detected)[:2]

    # Reset patient state
    for pid in patient_state:
        patient_state[pid] = {"label": "none", "confidence": 0, "center": None}

    # ---------- ASSIGNMENT LOGIC ----------
    if len(persons) == 1:
        # Decide patient based on X position
        cx, _ = persons[0]["center"]
        target = "P001" if cx < MID_X else "P002"
        patient_state[target] = persons[0]

    elif len(persons) == 2:
        # Left person → P001, Right person → P002
        patient_state["P001"] = persons[0]
        patient_state["P002"] = persons[1]

    # ---------- GLOBAL ALERT ----------
    now = time.time()
    if now - last_global_alert_time >= ALERT_INTERVAL:
        for pid in ["P001", "P002"]:
            label = patient_state[pid]["label"]
            conf = patient_state[pid]["confidence"]

            if label != "none" and conf >= CONF_THRESHOLD:
                send_alert(pid, label)

        last_global_alert_time = now

    # ---------- UI ----------
    cv2.line(frame, (MID_X, 0), (MID_X, FRAME_H), (255, 0, 0), 2)

    for pid, x in [("P001", 20), ("P002", MID_X + 20)]:
        cv2.putText(
            frame,
            f"{pid}: {patient_state[pid]['label'].upper()}",
            (x, FRAME_H - 30),
            cv2.FONT_HERSHEY_SIMPLEX,
            0.8,
            (0, 255, 0),
            2
        )

        if patient_state[pid]["center"]:
            cv2.circle(frame, patient_state[pid]["center"], 8, (0, 0, 255), -1)

    cv2.imshow(WINDOW_NAME, frame)

    if cv2.waitKey(1) & 0xFF == 27:
        break

cap.release()
cv2.destroyAllWindows()
