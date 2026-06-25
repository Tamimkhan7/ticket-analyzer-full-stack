from fastapi import FastAPI
from pydantic import BaseModel
from transformers import pipeline
import os

app = FastAPI()

MODEL_NAME = os.getenv("MODEL_NAME", "distilbert-base-uncased-finetuned-sst-2-english")
HF_HOME = os.getenv("HF_HOME", "/opt/hf-cache")

print(f"Loading model: {MODEL_NAME}")
sentiment_pipeline = pipeline("sentiment-analysis", model=MODEL_NAME)
print("Model loaded successfully!")

class AnalyzeRequest(BaseModel):
    text: str

class AnalyzeResponse(BaseModel):
    sentiment: str
    confidence: float

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/analyze")
def analyze(req: AnalyzeRequest) -> AnalyzeResponse:
    result = sentiment_pipeline(req.text[:512])[0]
    return AnalyzeResponse(
        sentiment=result["label"],      # POSITIVE / NEGATIVE
        confidence=round(result["score"], 4)
    )