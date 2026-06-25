FROM python:3.11-slim

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && \
    pip install --no-cache-dir fastapi uvicorn transformers

ENV HF_HOME=/opt/hf-cache
ENV MODEL_NAME=distilbert-base-uncased-finetuned-sst-2-english


RUN mkdir -p /opt/hf-cache && \
    python -c "from transformers import pipeline; \
    pipeline('sentiment-analysis', \
    model='distilbert-base-uncased-finetuned-sst-2-english')"

COPY . .

ENV TRANSFORMERS_OFFLINE=1

EXPOSE 5000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "5000"]