#!/usr/bin/env python3
"""Isolated TubePull MCP smoke test: metadata first, then actual MP4/MP3 bytes."""
import json
import sys
import urllib.request
import urllib.error
from urllib.parse import urlparse

ENDPOINT = "https://tubepull.com/mcp"
SAMPLE_URL = "https://www.youtube.com/watch?v=1DKm96Ftfko"
CLIENT_ID = "dzagent-github-actions-probe-2026-12-05"
HEADERS = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
    "User-Agent": "DZAgent-TubePull-Isolated-Probe/1.0",
    "X-MCP-Client-Id": CLIENT_ID,
}

def parse_rpc(raw):
    text = raw.decode("utf-8", errors="replace").strip()
    if text.startswith("data:"):
        text = "\n".join(line[5:].strip() for line in text.splitlines() if line.startswith("data:"))
    first, last = text.find("{"), text.rfind("}")
    if first < 0 or last < first:
        raise RuntimeError("No JSON-RPC object in response: " + repr(text[:1200]))
    return json.loads(text[first:last + 1])

def post(payload, session=None):
    headers = dict(HEADERS)
    if session:
        headers["Mcp-Session-Id"] = session
    req = urllib.request.Request(ENDPOINT, data=json.dumps(payload).encode(), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=90) as response:
            return response.status, response.headers, response.read()
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"TubePull HTTP {exc.code}: {exc.read(1200).decode(errors='replace')}") from exc

def rpc(method, params, session, request_id):
    status, headers, raw = post({
        "jsonrpc": "2.0", "id": request_id, "method": method, "params": params
    }, session)
    if status not in (200, 202):
        raise RuntimeError(f"{method} returned HTTP {status}")
    payload = parse_rpc(raw)
    if payload.get("error"):
        raise RuntimeError(f"{method} RPC error: {json.dumps(payload['error'])[:1000]}")
    return payload.get("result") or {}

def structured(result, label):
    value = result.get("structuredContent")
    if isinstance(value, dict):
        return value
    for item in result.get("content", []):
        if item.get("type") == "text":
            raw_text = item.get("text", "")
            try:
                value = json.loads(raw_text)
                if isinstance(value, dict):
                    return value
            except json.JSONDecodeError:
                return {"_message": raw_text}
    raise RuntimeError(label + " returned no structured data: " + json.dumps(result)[:1200])

def verify_download(url, fmt):
    parsed = urlparse(url)
    if (parsed.scheme != "https" or not parsed.hostname
            or not parsed.hostname.endswith(".r2.cloudflarestorage.com")
            or not parsed.path.startswith("/tubepull-delivery/dl/")):
        raise RuntimeError(f"Unexpected signed download destination: {parsed.hostname}{parsed.path}")
    req = urllib.request.Request(url, headers={"User-Agent": HEADERS["User-Agent"]})
    with urllib.request.urlopen(req, timeout=60) as response:
        mime = response.headers.get("Content-Type", "")
        body = response.read(20 * 1024 * 1024 + 1)
    if not 1024 <= len(body) <= 20 * 1024 * 1024:
        raise RuntimeError(f"{fmt}: unexpected file size {len(body)} bytes")
    if fmt == "mp4":
        if b"ftyp" not in body[:64]:
            raise RuntimeError(f"MP4 signature missing; mime={mime}, head={body[:32]!r}")
    else:
        if not (body.startswith(b"ID3") or (len(body) > 2 and body[0] == 0xFF and (body[1] & 0xE0) == 0xE0)):
            raise RuntimeError(f"MP3 signature missing; mime={mime}, head={body[:32]!r}")
    print(f"{fmt.upper()}_DOWNLOAD_OK bytes={len(body)} mime={mime}", flush=True)

def main():
    init = {
        "jsonrpc": "2.0", "id": 1, "method": "initialize",
        "params": {
            "protocolVersion": "2024-11-05", "capabilities": {},
            "clientInfo": {"name": "dzagent", "version": "1.0.0"}
        }
    }
    status, headers, raw = post(init)
    if status != 200:
        raise RuntimeError(f"initialize returned HTTP {status}")
    session = headers.get("Mcp-Session-Id")
    initialized_req = urllib.request.Request(
        ENDPOINT,
        data=json.dumps({"jsonrpc": "2.0", "method": "notifications/initialized"}).encode(),
        headers={**HEADERS, **({"Mcp-Session-Id": session} if session else {})},
        method="POST",
    )
    with urllib.request.urlopen(initialized_req, timeout=30) as response:
        print("INITIALIZED_HTTP", response.status, flush=True)
    listed = rpc("tools/list", {}, session, 2)
    names = {tool.get("name") for tool in listed.get("tools", [])}
    if not {"download_video", "get_video_info"}.issubset(names):
        raise RuntimeError("TubePull missing expected tools: " + ",".join(sorted(names)))
    print("TUBEPULL_TOOLS_OK", ",".join(sorted(names)), flush=True)

    info_result = rpc("tools/call", {
        "name": "get_video_info", "arguments": {"url": SAMPLE_URL}
    }, session, 3)
    info = structured(info_result, "get_video_info")
    if info_result.get("isError") or info.get("_message"):
        raise RuntimeError("METADATA_ONLY_FAILED: " + json.dumps(info)[:1200])
    print("VIDEO_INFO_OK title=" + str(info.get("title", ""))[:120], flush=True)

    for request_id, fmt in ((4, "mp4"), (5, "mp3")):
        result = rpc("tools/call", {
            "name": "download_video",
            "arguments": {"url": SAMPLE_URL, "format": fmt, "quality": "720p"}
        }, session, request_id)
        data = structured(result, fmt)
        if result.get("isError") or data.get("failure_reason") or data.get("_message"):
            raise RuntimeError(f"{fmt} tool failed: {json.dumps(data)[:1200]}")
        download_url = data.get("download_url") or data.get("downloadUrl")
        if not download_url:
            raise RuntimeError(f"{fmt} result missing downloadUrl: {json.dumps(data)[:1200]}")
        verify_download(download_url, fmt)
    print("TUBEPULL_MCP_DOWNLOAD_SMOKE=PASS", flush=True)

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("TUBEPULL_MCP_PROBE=FAIL: " + str(exc), file=sys.stderr, flush=True)
        sys.exit(1)
