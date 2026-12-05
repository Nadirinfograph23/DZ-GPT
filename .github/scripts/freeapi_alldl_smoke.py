#!/usr/bin/env python3
"""One-call FreeAPI AllDL smoke test for MP4 and MP3 byte signatures."""
import json
import urllib.parse
import urllib.request

SOURCE = "https://www.youtube.com/watch?v=1DKm96Ftfko"
API = "https://freeapi.pro/api/alldl?url=" + urllib.parse.quote(SOURCE, safe="")
UA = "DZAgent-FreeAPI-Isolated-Smoke/1.0"

def fetch(url, limit=30 * 1024 * 1024):
    parsed = urllib.parse.urlparse(url)
    if parsed.scheme != "https" or not parsed.hostname:
        raise RuntimeError("Returned media URL is not HTTPS")
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=75) as response:
        mime = response.headers.get("Content-Type", "")
        body = response.read(limit + 1)
    if not 1024 <= len(body) <= limit:
        raise RuntimeError(f"Unexpected media size: {len(body)} bytes")
    return body, mime

def main():
    req = urllib.request.Request(API, headers={"User-Agent": UA, "Accept": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as response:
        if response.status != 200:
            raise RuntimeError(f"API HTTP {response.status}")
        payload = json.loads(response.read(2 * 1024 * 1024).decode("utf-8"))
    if payload.get("success") is not True:
        raise RuntimeError("API did not report success: " + json.dumps(payload)[:1000])
    media = payload.get("mediaInfo") or {}
    print("METADATA_OK title=" + str(media.get("title", ""))[:120], flush=True)
    for kind, key in (("mp4", "videoUrl"), ("mp3", "audioUrl")):
        url = media.get(key)
        if not isinstance(url, str) or not url:
            raise RuntimeError(f"API response missing {key}: " + json.dumps(media)[:1200])
        body, mime = fetch(url)
        if kind == "mp4":
            if b"ftyp" not in body[:64]:
                raise RuntimeError(f"MP4 signature missing; mime={mime}; head={body[:32]!r}")
        else:
            if not (body.startswith(b"ID3") or (len(body) > 2 and body[0] == 0xFF and (body[1] & 0xE0) == 0xE0)):
                raise RuntimeError(f"MP3 signature missing; mime={mime}; head={body[:32]!r}")
        print(f"{kind.upper()}_DOWNLOAD_OK bytes={len(body)} mime={mime}", flush=True)
    print("FREEAPI_ALLDL_SMOKE=PASS", flush=True)

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("FREEAPI_ALLDL_SMOKE=FAIL: " + str(exc), flush=True)
        raise
