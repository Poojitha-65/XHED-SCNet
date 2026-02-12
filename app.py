from flask import Flask, render_template, request, redirect, url_for, session
import torch
import pickle
import os
from PIL import Image
import torchvision.transforms as transforms
from torchvision import models
import torch.nn as nn
import numpy as np


# ======================================================
# App Config
# ======================================================

app = Flask(__name__)
app.secret_key = "xhed_medical_ai_2026"

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

UPLOAD_FOLDER = os.path.join(BASE_DIR, "static/uploads")

os.makedirs(UPLOAD_FOLDER, exist_ok=True)

app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

DEVICE = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print("Using Device:", DEVICE)


# ======================================================
# Load CNN (ResNet50 Feature Extractor)
# ======================================================

print("Loading CNN...")

cnn = models.resnet50(weights=None)
cnn.fc = nn.Identity()

cnn.load_state_dict(
    torch.load("models/cnn_best.pth", map_location=DEVICE),
    strict=False
)

cnn = cnn.to(DEVICE)
cnn.eval()

print("CNN Loaded")


# ======================================================
# Load XGBoost Meta Model
# ======================================================

print("Loading XGBoost...")

with open("models/xgboost_final.pkl", "rb") as f:
    meta_model = pickle.load(f)

print("XGBoost Loaded")


# ======================================================
# Image Transform
# ======================================================

transform = transforms.Compose([

    transforms.Resize((224, 224)),
    transforms.ToTensor(),

    transforms.Normalize(
        mean=[0.485, 0.456, 0.406],
        std=[0.229, 0.224, 0.225]
    )
])


# ======================================================
# Routes
# ======================================================


# ---------------- Home ----------------
@app.route("/")
def home():
    return render_template("home.html")


# ---------------- Diagnose Page ----------------
@app.route("/diagnose")
def diagnose():
    return render_template("diagnose.html")


# ---------------- Prediction ----------------
@app.route("/predict", methods=["POST"])
def predict():

    if "image" not in request.files:
        return redirect(url_for("diagnose"))

    file = request.files["image"]

    if file.filename == "":
        return redirect(url_for("diagnose"))


    # Save image
    filename = file.filename
    save_path = os.path.join(app.config["UPLOAD_FOLDER"], filename)

    file.save(save_path)


    # Load image
    img = Image.open(save_path).convert("RGB")

    img = transform(img).unsqueeze(0).to(DEVICE)


    # Feature Extraction
    with torch.no_grad():

        feats = cnn(img)
        feats = feats.cpu().numpy()


    # Prediction
    prob = meta_model.predict_proba(feats)[0]

    pred = int(np.argmax(prob))   # force int

    label = "Malignant" if pred == 1 else "Benign"

    confidence = float(round(prob[pred] * 100, 2))   # force float


    # Risk Level
    if confidence < 60:
        risk = "Low"
    elif confidence < 85:
        risk = "Medium"
    else:
        risk = "High"


    # Image URL
    img_url = f"/static/uploads/{filename}"


    # Store ONLY Python types
    session["result"] = str(label)
    session["confidence"] = confidence
    session["risk"] = str(risk)
    session["img_path"] = str(img_url)


    return redirect(url_for("dashboard"))



# ---------------- Dashboard ----------------
@app.route("/dashboard")
def dashboard():

    if "result" not in session:
        return redirect(url_for("diagnose"))

    return render_template(

        "dashboard.html",

        result=session["result"],
        confidence=session["confidence"],
        risk=session["risk"],
        img_path=session["img_path"]

    )


# ---------------- Explainability ----------------
@app.route("/explain")
def explain():

    return render_template("explain.html")


# ---------------- Metrics ----------------
@app.route("/metrics")
def metrics():

    return render_template("metrics.html")


# ======================================================
# Run Server
# ======================================================

if __name__ == "__main__":

    app.run(
        host="0.0.0.0",
        port=5000,
        debug=True
    )
