#!/usr/bin/env python3
"""Loopback-only yt-dlp bridge for DZTube on Android/Termux.

Only accepts YouTube URLs and browser requests originating from dzagent.app.
The service is intentionally bound to 127.0.0.1 and must never be exposed publicly.
"""
import json
import mimetypes
import os
import re
import shutil
import subprocess
import tempfile
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, quote, urlparse

HOST = "127.0.0.1"
PORT = int(os.environ.get("DZTUBE_LOCAL_PORT", "8765"))
YTDLP = shutil.which("yt-dlp") or "yt-dlp"
ALLOWED_ORIGINS = {"https://dzagent.app", "https://www.dzagent.app"}
VIDEO_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")
JOB_LOCK = threading.BoundedSemaphore(1)
JOB_TIMEOUT = 20 * 60


def youtube_url(raw):
    try:
        parsed = urlparse(raw)
    except Exception:
        return None
    host = (parsed.hostname or "").lower().rstrip(".")
    if parsed.scheme != "https" or parsed.username or parsed.password or parsed.port:
        return None
    if host not in {
        "youtube.com", "www.youtube.com", "m.youtube.com",
        "music.youtube.com", "youtu.be", "youtube-nocookie.com",
        "www.youtube-nocookie.com",
    }:
        return None
    video_id = None
    if host == "youtu.be":
        video_id = parsed.path.strip("/").split("/")[0]
    else:
        query = parse_qs(parsed.query)
        video_id = (query.get("v") or [None])[0]
        if not video_id:
            match = re.match(r"^/(?:shorts|embed|live)/([A-Za-z0-9_-]{11})(?:/|$)", parsed.path)
            video_id = match.group(1) if match else None
    return raw if video_id and VIDEO_ID.fullmatch(video_id) else None


def cors_headers(origin):
    headers = {
        "Access-Control-Allow-Origin": origin if origin in ALLOWED_ORIGINS else "https://dzagent.app",
        "Vary": "Origin",
        "Cache-Control": "no-store",
        "X-Content-Type-Options": "nosniff",
    }
    return headers


class Handler(BaseHTTPRequestHandler):
    server_version = "DZTubeLocal/1.0"

    def log_message(self, fmt, *args):
        print("[DZTube-local] " + (fmt % args), flush=True)

    def send_json(self, status, payload, origin):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        for key, value in cors_headers(origin).items():
            self.send_header(key, value)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        origin = self.headers.get("Origin", "")
        if origin not in ALLOWED_ORIGINS:
            self.send_error(403)
            return
        self.send_response(204)
        for key, value in cors_headers(origin).items():
            self.send_header(key, value)
        self.send_header("Access-Control-Allow-Methods", "GET, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        if self.headers.get("Access-Control-Request-Private-Network") == "true":
            self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Access-Control-Max-Age", "600")
        self.end_headers()

    def do_GET(self):
        origin = self.headers.get("Origin", "")
        if origin and origin not in ALLOWED_ORIGINS:
            self.send_json(403, {"error": "origin_not_allowed"}, origin)
            return
        parsed = urlparse(self.path)
        if parsed.path == "/health":
            self.send_json(200, {"ok": True, "service": "dztube-termux", "engine": "yt-dlp"}, origin)
            return
        if parsed.path != "/download":
            self.send_json(404, {"error": "not_found"}, origin)
            return

        query = parse_qs(parsed.query)
        video = youtube_url((query.get("url") or [""])[0])
        if not video:
            self.send_json(400, {"error": "invalid_youtube_url"}, origin)
            return
        fmt = (query.get("format") or ["mp4"])[0].lower()
        if fmt not in {"mp4", "mp3", "audio"}:
            self.send_json(400, {"error": "unsupported_format"}, origin)
            return
        try:
            quality = int((query.get("quality") or ["360"])[0])
        except ValueError:
            quality = 360
        quality = max(144, min(1080, quality))

        if not JOB_LOCK.acquire(blocking=False):
            self.send_json(429, {"error": "download_busy", "retryAfter": 15}, origin)
            return

        try:
            self.run_download(video, fmt, quality, origin)
        finally:
            JOB_LOCK.release()

    def run_download(self, video, fmt, quality, origin):
        with tempfile.TemporaryDirectory(prefix="dztube-") as temp:
            folder = Path(temp)
            template = str(folder / "%(title).80s-%(id)s.%(ext)s")
            args = [
                YTDLP, "--no-playlist", "--no-warnings", "--newline",
                "--socket-timeout", "25", "--retries", "3",
                "--fragment-retries", "3", "--extractor-retries", "3",
                "--no-part", "--restrict-filenames",
                "--js-runtimes", "node",
                "--output", template,
                "--print", "after_move:filepath",
            ]
            if fmt in {"mp3", "audio"}:
                args += ["-f", "bestaudio/best", "-x", "--audio-format", "mp3", "--audio-quality", "128K"]
            else:
                args += [
                    "-f",
                    f"bestvideo[height<={quality}][ext=mp4]+bestaudio[ext=m4a]/best[height<={quality}][ext=mp4]/best[height<={quality}]/best",
                    "--merge-output-format", "mp4",
                ]
            args.append(video)

            try:
                result = subprocess.run(
                    args, cwd=temp, capture_output=True, text=True,
                    timeout=JOB_TIMEOUT, check=False,
                )
            except subprocess.TimeoutExpired:
                self.send_json(504, {"error": "download_timeout"}, origin)
                return
            except Exception as exc:
                self.send_json(502, {"error": "yt_dlp_start_failed", "detail": str(exc)[:500]}, origin)
                return

            if result.returncode != 0:
                detail = (result.stderr or result.stdout or "yt-dlp failed")[-1800:]
                self.send_json(502, {"error": "youtube_download_failed", "detail": detail}, origin)
                return

            printed = [line.strip() for line in result.stdout.splitlines() if line.strip()]
            file_path = Path(printed[-1]) if printed else None
            if not file_path or not file_path.is_file() or file_path.stat().st_size <= 0:
                candidates = [p for p in folder.iterdir() if p.is_file() and p.stat().st_size > 0]
                file_path = max(candidates, key=lambda p: p.stat().st_size) if candidates else None
            if not file_path or not file_path.is_file() or file_path.stat().st_size <= 0:
                self.send_json(502, {"error": "empty_media_output"}, origin)
                return

            size = file_path.stat().st_size
            mime = mimetypes.guess_type(file_path.name)[0] or "application/octet-stream"
            safe_name = file_path.name.replace('"', "_").replace("\\", "_")
            self.send_response(200)
            for key, value in cors_headers(origin).items():
                self.send_header(key, value)
            self.send_header("Content-Type", mime)
            self.send_header("Content-Length", str(size))
            self.send_header("Content-Disposition", f"attachment; filename=\"{safe_name}\"; filename*=UTF-8''{quote(file_path.name)}")
            self.send_header("Accept-Ranges", "none")
            self.end_headers()
            try:
                with file_path.open("rb") as media:
                    while True:
                        chunk = media.read(1024 * 1024)
                        if not chunk:
                            break
                        self.wfile.write(chunk)
            except (BrokenPipeError, ConnectionResetError):
                print("[DZTube-local] Browser disconnected during transfer", flush=True)


if __name__ == "__main__":
    print(f"DZTube local downloader listening on http://{HOST}:{PORT}", flush=True)
    print("Keep Termux open while downloading. This server is loopback-only.", flush=True)
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()
