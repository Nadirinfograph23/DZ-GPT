FROM node:22-bookworm-slim

ENV NODE_ENV=production
ENV PATH="/opt/yt-dlp/bin:${PATH}"
WORKDIR /app

RUN apt-get update && apt-get install -y --no-install-recommends \
    ca-certificates ffmpeg python3 python3-venv \
    && rm -rf /var/lib/apt/lists/*

RUN python3 -m venv /opt/yt-dlp \
    && /opt/yt-dlp/bin/pip install --no-cache-dir "yt-dlp[default]" \
    && ln -s /opt/yt-dlp/bin/yt-dlp /usr/local/bin/yt-dlp

WORKDIR /app/services/download
COPY services/download/package.json ./
RUN npm install --omit=dev
COPY services/download/ ./

EXPOSE 8080
CMD ["npm", "start"]
