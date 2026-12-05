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

def main():
    initialize = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "initialize",
        "params": {
            "protocolVersion": "2025-03-26",
            "capabilities": {},
            "clientInfo": {"name": "dzagent-isolated-probe", "version": "1.0"}
        }
    }
    status, headers, raw = post(initialize)
    print("INITIALIZE_HTTP", status, "CONTENT_TYPE", headers.get("Content-Type"), "SESSION", bool(headers.get("Mcp-Session-Id")), "BODY", raw[:1500].decode("utf-8", errors="replace"), flush=True)
    if status != 200:
        raise RuntimeError(f"initialize returned HTTP {status}")
    session = headers.get("Mcp-Session-Id")
    print("INITIALIZE_RESPONSE_RECEIVED", flush=True)

    if session:
        req = urllib.request.Request(
            ENDPOINT,
            data=json.dumps({"jsonrpc":"2.0","method":"notifications/initialized"}).encode(),
            headers={**HEADERS, "Mcp-Session-Id": session},
            method="POST"
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as response:
                print("INITIALIZED_NOTIFICATION_HTTP", response.status, flush=True)
        except urllib.error.HTTPError as exc:
            print("INITIALIZED_NOTIFICATION_HTTP", exc.code, exc.read(500).decode(errors="replace"), flush=True)

    status, headers, raw = post({"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}, session)
    listed = parse_response(raw)
    if "error" in listed:
        raise RuntimeError("tools/list error: " + json.dumps(listed["error"])[:1000])
    tools = listed.get("result", {}).get("tools", [])
    print("TOOLS_LIST_OK", json.dumps([{"name": t.get("name"), "description": t.get("description","")[:220], "inputSchema":t.get("inputSchema",{})} for t in tools])[:7000], flush=True)
    names = {t.get("name") for t in tools}
    required = {"download_video", "get_video_info", "get_download_status"}
    if not required.issubset(names):
        raise RuntimeError("Missing expected tools: " + ", ".join(sorted(required - names)))
    print("SAVEDOCK_MCP_PROBE=PASS", flush=True)

if __name__ == "__main__":
    try:
        main()
    except Exception as exc:
        print("SAVEDOCK_MCP_PROBE=FAIL:", exc, file=sys.stderr, flush=True)
        sys.exit(1)
