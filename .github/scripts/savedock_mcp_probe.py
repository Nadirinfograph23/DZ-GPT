#!/usr/bin/env python3
"""Probe SaveDock's public Streamable HTTP MCP endpoint without downloading media."""
import json
import sys
import urllib.request
import urllib.error

ENDPOINT = "https://mcp.savedock.pro/mcp"
HEADERS = {
    "Content-Type": "application/json",
    "Accept": "application/json, text/event-stream",
    "User-Agent": "DZAgent-SaveDock-Isolated-Probe/1.0",
}

def parse_response(raw):
    text = raw.decode('utf-8', errors='replace').strip()
    first = text.find('{')
    last = text.rfind('}')
    if first < 0 or last < first:
        raise RuntimeError('MCP response did not contain a JSON object: ' + repr(text[:1200]))
    text = text[first:last + 1]
    repaired = []
    in_string = False
    escaped = False
    for ch in text:
        if in_string and ch == '\n':
            repaired.append('\\n')
            continue
        if in_string and ch == '\r':
            continue
        repaired.append(ch)
        if escaped:
            escaped = False
        elif ch == '\\':
            escaped = True
        elif ch == '"':
            in_string = not in_string
    try:
        return json.loads(''.join(repaired))
    except json.JSONDecodeError as exc:
        raise RuntimeError('Malformed MCP JSON: ' + repr(text[:1500])) from exc

def post(payload, session=None):
    headers = dict(HEADERS)
    if session:
        headers["Mcp-Session-Id"] = session
    req = urllib.request.Request(ENDPOINT, data=json.dumps(payload).encode(), headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as response:
            body = response.read()
            return response.status, response.headers, body
    except urllib.error.HTTPError as exc:
        detail = exc.read(1200).decode(errors="replace")
        raise RuntimeError(f"MCP HTTP {exc.code}: {detail}") from exc

def rpc_call(method, params, session, request_id):
    status, headers, raw = post({"jsonrpc":"2.0", "id":request_id, "method":method, "params":params}, session)
    response = parse_response(raw)
    if "error" in response:
        raise RuntimeError(method + " RPC error: " + json.dumps(response["error"])[:1000])
    return response.get("result", {})

def unpack_tool_result(result):
    structured = result.get("structuredContent")
    if isinstance(structured, dict):
        return structured
    for item in result.get("content", []):
        if item.get("type") == "text":
            try:
                parsed = json.loads(item.get("text", ""))
                if isinstance(parsed, dict):
                    return parsed
            except json.JSONDecodeError:
                pass
    raise RuntimeError("Tool result did not contain structured JSON: " + json.dumps(result)[:1200])

def fetch_download(url, label):
    req = urllib.request.Request(url, headers={"User-Agent":"DZAgent-SaveDock-Isolated-Probe/1.0"})
    with urllib.request.urlopen(req, timeout=45) as response:
        mime = response.headers.get("Content-Type", "")
        body = response.read(20 * 1024 * 1024 + 1)
    if len(body) < 1024 or len(body) > 20 * 1024 * 1024:
        raise RuntimeError(f"{label}: unexpected file size {len(body)} bytes")
    if label == "MP4":
        if b"ftyp" not in body[:64] and "video/mp4" not in mime:
            raise RuntimeError(f"MP4 signature/MIME mismatch: {mime}; {body[:32]!r}")
    else:
        if not (body.startswith(b"ID3") or (len(body) > 2 and body[0] == 0xFF and (body[1] & 0xE0) == 0xE0)):
            raise RuntimeError(f"MP3 signature mismatch: {mime}; {body[:32]!r}")
    print(f"{label}_DOWNLOAD_OK bytes={len(body)} mime={mime}", flush=True)

def run_download(session, url, audio_only, label, request_id):
    result = rpc_call("tools/call", {"name":"download_video", "arguments":{"url":url, "audio_only":audio_only, "wait_seconds":120}}, session, request_id)
    data = unpack_tool_result(result)
    for attempt in range(8):
        state = str(data.get("status", "")).lower()
        result_data = data.get("result") if isinstance(data.get("result"), dict) else {}
        download_url = data.get("download_url") or result_data.get("download_url")
        if state == "done" and download_url:
            fetch_download(download_url, label)
            return
        if state in ("failed", "error"):
            raise RuntimeError(label + " download failed: " + json.dumps(data)[:1200])
        job_id = data.get("job_id") or data.get("id")
        if not job_id:
            raise RuntimeError(label + " returned no download_url or job_id: " + json.dumps(data)[:1200])
        status_result = rpc_call("tools/call", {"name":"get_download_status", "arguments":{"job_id":job_id, "wait_seconds":20}}, session, request_id + 10 + attempt)
        data = unpack_tool_result(status_result)
    raise TimeoutError(label + " did not finish after status polling: " + json.dumps(data)[:1000])

def main():
    initialize = {"jsonrpc":"2.0", "id":1, "method":"initialize", "params":{"protocolVersion":"2025-03-26", "capabilities":{}, "clientInfo":{"name":"dzagent-isolated-probe", "version":"1.0"}}}
    status, headers, raw = post(initialize)
    print("INITIALIZE_HTTP", status, "CONTENT_TYPE", headers.get("Content-Type"), "SESSION", bool(headers.get("Mcp-Session-Id")), "BODY", raw[:1200].decode("utf-8", errors="replace"), flush=True)
    if status != 200:
        raise RuntimeError("MCP initialize failed")
    session = headers.get("Mcp-Session-Id")
    if not session:
        raise RuntimeError("MCP server did not return a session id")
    print("INITIALIZE_OK", flush=True)
    req = urllib.request.Request(ENDPOINT, data=json.dumps({"jsonrpc":"2.0", "method":"notifications/initialized"}).encode(), headers={**HEADERS, "Mcp-Session-Id":session}, method="POST")
    with urllib.request.urlopen(req, timeout=20) as response:
        print("INITIALIZED_NOTIFICATION_HTTP", response.status, flush=True)
    listed = rpc_call("tools/list", {}, session, 2)
    tools = listed.get("tools", [])
    names = {tool.get("name") for tool in tools}
    required = {"download_video", "get_video_info", "get_download_status"}
    if not required.issubset(names):
        raise RuntimeError("Missing expected tools: " + ", ".join(sorted(required - names)))
    print("TOOLS_LIST_OK", ",".join(sorted(names)), flush=True)
    print("FREE_TIER_NOTE: server advertises only a few free downloads per day; this test uses two sample downloads.", flush=True)
    sample = "https://www.youtube.com/watch?v=jNQXAC9IVRw"
    run_download(session, sample, False, "MP4", 3)
    run_download(session, sample, True, "MP3", 4)
    print("SAVEDOCK_MCP_DOWNLOAD_SMOKE=PASS", flush=True)
if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("SAVEDOCK_MCP_PROBE=FAIL:", exc, file=sys.stderr, flush=True)
        sys.exit(1)
