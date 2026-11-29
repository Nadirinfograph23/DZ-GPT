FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1 \
    PORT=8080

RUN apt-get update \
    && apt-get install -y --no-install-recommends ffmpeg ca-certificates \
    && rm -rf /var/lib/apt/lists/* \
    && pip install --no-cache-dir yt-dlp bgutil-ytdlp-pot-provider==2.0.2

WORKDIR /app
COPY server.mjs /app/server.mjs
RUN useradd --system --uid 10001 --home-dir /nonexistent downloader
USER 10001

EXPOSE 8080
CMD ["python3", "-c", "import os; os.execvp('node', ['node', '/app/server.mjs'])"]
