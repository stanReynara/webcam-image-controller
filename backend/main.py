from pathlib import Path
import cv2
from fer import FER

# Build absolute path
base_dir = Path(__file__).resolve().parent
image_path = base_dir / "templates" / "images" / "smile.jpg"

print(f"Trying to read image at: {image_path}")

# Read image
input_image = cv2.imread(str(image_path))

# Check if image exists and loaded properly
if input_image is None:
    raise FileNotFoundError(f"Could not load image: {image_path}")

# Detect emotion
emotion_detector = FER(mtcnn=True)
results = emotion_detector.detect_emotions(input_image)

print(results)

# Optional: print top emotion
if results:
    top_emotion, score = emotion_detector.top_emotion(input_image)
    print(f"Top emotion: {top_emotion} (score={score:.2f})")
