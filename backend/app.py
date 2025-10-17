from flask import Flask, request, jsonify
from flask_cors import CORS
import tempfile
import cv2
import os
from fer import FER
import logging

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# ---- Logging setup ----
LOG_FILE = "mood_log.txt"
logging.basicConfig(
    filename=LOG_FILE,
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
)
console = logging.StreamHandler()
console.setLevel(logging.INFO)
formatter = logging.Formatter("%(asctime)s [%(levelname)s] %(message)s")
console.setFormatter(formatter)
logging.getLogger().addHandler(console)

# ---- FER detector ----
detector = FER(mtcnn=True)

# Global variable to store latest mood
latest_mood = {"mood": "neutral", "confidence": 0.0, "all_emotions": {}}

# ---- Routes ----
@app.route("/predict_mood", methods=["POST"])
@app.route("/predict_mood", methods=["POST"])
def predict_mood():
    global latest_mood  # add this line
    if "frame" not in request.files:
        logging.warning("No frame uploaded")
        return jsonify({"error": "No frame uploaded"}), 400

    file = request.files["frame"]

    # Save uploaded frame temporarily
    with tempfile.NamedTemporaryFile(delete=False) as tmp:
        file.save(tmp.name)
        frame = cv2.imread(tmp.name)
    os.unlink(tmp.name)

    if frame is None:
        logging.warning("Invalid image received")
        return jsonify({"error": "Invalid image"}), 400

    # Run emotion detection
    results = detector.detect_emotions(frame)

    if not results:
        logging.info("No face detected in frame")
        latest_mood = {
            "mood": "no_face_detected",
            "confidence": 0.0,
            "all_emotions": {},
        }
        return jsonify(latest_mood), 200

    # Process the first face
    top_emotions = results[0]["emotions"]
    mood = max(top_emotions, key=top_emotions.get)
    confidence = float(top_emotions[mood])

    # ---- Update global latest_mood ----
    latest_mood = {
        "mood": mood,
        "confidence": confidence,
        "all_emotions": top_emotions,
    }

    # ---- Log the result ----
    logging.info(f"Mood detected: {mood} ({confidence:.2f}) | All: {top_emotions}")

    return jsonify(latest_mood)

@app.route("/current_mood", methods=["GET"])
def current_mood():
    return jsonify(latest_mood)

@app.route("/", methods=["GET"])
def index():
    return "Hello, Flask is running!"

if __name__ == "__main__":
    logging.info("Starting Flask mood detection server...")
    app.run(host="0.0.0.0", port=5000, debug=True)
