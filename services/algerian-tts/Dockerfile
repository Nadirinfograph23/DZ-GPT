FROM python:3.11-slim
ENV PYTHONUNBUFFERED=1 HF_HOME=/data/huggingface PORT=8000
RUN apt-get update && apt-get install -y --no-install-recommends libsndfile1 espeak-ng ca-certificates && rm -rf /var/lib/apt/lists/*
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && pip install --no-cache-dir -r requirements.txt
COPY app.py .
EXPOSE 8000
CMD ["sh","-c","uvicorn app:app --host 0.0.0.0 --port ${PORT}"]
