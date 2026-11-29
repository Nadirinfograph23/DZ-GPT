FROM node:20-bookworm-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PORT=8080 \
    YTDLP_BIN=/opt/venv/bin/yt-dlp

RUN apt-get update \
    && apt-get install -y --no-install-recommends python3 python3-venv ffmpeg ca-certificates \
    && python3 -m venv /opt/venv \
    && /opt/venv/bin/pip install --no-cache-dir yt-dlp bgutil-ytdlp-pot-provider==2.0.2 \
    && apt-get purge -y python3-venv \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY server.mjs /app/server.mjs
RUN useradd --system --uid 10001 --home-dir /nonexistent downloader
USER 10001

EXPOSE 8080
CMD ["node", "/app/server.mjs"]
