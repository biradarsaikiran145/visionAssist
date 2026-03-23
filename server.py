from flask import Flask, request, jsonify
from flask_cors import CORS
import base64
import numpy as np
import cv2
from ultralytics import YOLO
import easyocr

app = Flask(__name__)
CORS(app)   # 🔥 THIS FIXES YOUR ERROR

# Load models once
model = YOLO("yolov8n.pt")
reader = easyocr.Reader(['en'])

@app.route("/analyze", methods=["POST"])
def analyze():
    data = request.json['image']

    img_bytes = base64.b64decode(data)
    np_arr = np.frombuffer(img_bytes, np.uint8)
    img = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

    results = model(img)

    # Handle no detection safely
    objects = []
    if len(results[0].boxes.cls) > 0:
        objects = [results[0].names[int(c)] for c in results[0].boxes.cls]

    text = reader.readtext(img, detail=0)

    return jsonify({
        "objects": objects,
        "text": text
    })


@app.route("/")
def home():
    return "Mai Abhi bee Zinda hu re ,Tension mat kar lala!!"
    

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
