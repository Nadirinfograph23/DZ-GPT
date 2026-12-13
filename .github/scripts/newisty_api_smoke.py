#!/usr/bin/env python3
"""Isolated smoke test for Newisty's documented public video downloader API.
Uses only a short Creative Commons sample; never touches production services.
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

BASE = "https://newisty.com/api/video-downloader"
SAMPLE = "https://www.youtube.com/watch?v=aqz-KE-bpKQ"
TIMEOUT = 25

def request(path, method="GET", payload=None):
    data = None if payload is None else json.dumps(payload).encode()
    headers = {"User-Agent": "DZAgent-Newisty-Isolated-Smoke/1.0"}
    if data is not None:
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(BASE + path, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=TIMEOUT) as response:
            return response.status, response.headers, response.read()
    except urllib.error.HTTPError as exc:
        detail = exc.read(1000).decode(errors="replace")
        raise RuntimeError(f"{method} {BASE + path} returned HTTP {exc.code}: {detail}") from exc

def start_job(fmt):
    status, _, raw = request("/info", "POST", {"url": SAMPLE})
    info = json.loads(raw)
    if status != 200 or not info.get("status"):
        raise RuntimeError("info endpoint rejected sample: " + raw[:500].decode(errors="replace"))
    title = info.get("data", {}).get("title", "")
    print(f"INFO OK: {title!r}", flush=True)

    status, _, raw = request("/start", "POST", {"url": SAMPLE, "format": fmt})
    started = json.loads(raw)
    if status not in (200, 202) or not started.get("status"):
        raise RuntimeError(f"start failed for {fmt}: " + raw[:500].decode(errors="replace"))
    data = started.get("data") or {}
    if data.get("mode") == "direct":
        url = data.get("download_url")
        if not url:
            raise RuntimeError("direct mode did not return download_url")
        return ("direct", url, data.get("filename", fmt))
    job_id = data.get("job_id")
    if not job_id:
        raise RuntimeError("queued mode did not return job_id")
    return ("queued", job_id, fmt)

def download_job(mode, identifier, label):
    if mode == "direct":
        url = identifier
        req = urllib.request.Request(url, headers={"User-Agent": "DZAgent-Newisty-Isolated-Smoke/1.0"})
        with urllib.request.urlopen(req, timeout=TIMEOUT) as response:
            body = response.read()
            mime = response.headers.get("Content-Type", "")
    else:
        last = None
        for attempt in range(60):
            try:
                status, _, raw = request("/progress/" + identifier)
                obj = json.loads(raw)
                state = (obj.get("data") or {}).get("status")
                percent = (obj.get("data") or {}).get("percent")
                print(f"{label}: {state or 'unknown'} {percent if percent is not None else ''}", flush=True)
                if state == "done":
                    break
                if state == "failed":
                    raise RuntimeError("job failed: " + raw[:500].decode(errors="replace"))
            except urllib.error.HTTPError as exc:
                if exc.code != 404 or attempt >= 10:
                    raise
                print("job not visible yet; tolerating startup 404", flush=True)
            time.sleep(3)
        else:
            raise TimeoutError(f"{label} did not finish within 180 seconds")
        status, headers, body = request("/download/" + identifier)
        mime = headers.get("Content-Type", "")
    if len(body) < 1024:
        raise RuntimeError(f"{label} response too small ({len(body)} bytes)")
    if label == "best-mp4":
        if b"ftyp" not in body[:64] and "video/mp4" not in mime:
            raise RuntimeError(f"MP4 signature/MIME mismatch: {mime}, {body[:24]!r}")
    elif label == "audio-mp3":
        if not (body.startswith(b"ID3") or (len(body) > 2 and body[0] == 0xFF and (body[1] & 0xE0) == 0xE0)):
            raise RuntimeError(f"MP3 signature mismatch: {mime}, {body[:24]!r}")
    print(f"{label} DOWNLOAD OK: {len(body)} bytes; MIME={mime}", flush=True)

def main():
    for fmt in ("best-mp4", "audio-mp3"):
        mode, identifier, label = start_job(fmt)
        download_job(mode, identifier, label)
    print("NEWISTY_PUBLIC_API_SMOKE=PASS", flush=True)

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print(f"NEWISTY_PUBLIC_API_SMOKE=FAIL: {exc}", file=sys.stderr, flush=True)
        sys.exit(1)
