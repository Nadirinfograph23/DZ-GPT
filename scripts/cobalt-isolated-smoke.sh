#!/usr/bin/env bash
set -euo pipefail

API_URL="${COBALT_API_URL:-http://127.0.0.1:9000/}"
# Big Buck Bunny by Blender Foundation; the open movie is distributed under CC BY 3.0.
TEST_VIDEO_URL="https://www.youtube.com/watch?v=aqz-KE-bpKQ"
TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

request_and_download() {
  local label="$1"
  local payload="$2"
  local expected="$3"
  local response="$TMP_DIR/${label}.json"
  local output="$TMP_DIR/${label}.${expected}"

  echo "Requesting Cobalt ${label}..."
  local http_code
  http_code="$(curl --silent --show-error \
    --retry 2 --retry-delay 2 --max-time 90 \
    --output "$response" --write-out '%{http_code}' \
    -H 'accept: application/json' \
    -H 'content-type: application/json' \
    --data "$payload" \
    "$API_URL")"
  if [[ "$http_code" -lt 200 || "$http_code" -ge 300 ]]; then
    echo "Cobalt API returned HTTP $http_code for ${label}:"
    cat "$response"
    return 1
  fi

  local status
  status="$(jq -r '.status // empty' "$response")"
  local media_url
  media_url="$(jq -r '.url // empty' "$response")"

  if [[ "$status" != "tunnel" && "$status" != "redirect" ]]; then
    echo "Cobalt returned unsupported status for ${label}: ${status:-missing}"
    cat "$response"
    return 1
  fi
  if [[ -z "$media_url" ]]; then
    echo "Cobalt response did not contain a media URL for ${label}."
    cat "$response"
    return 1
  fi
  if [[ "$media_url" == /* ]]; then
    media_url="${API_URL%/}${media_url}"
  fi

  curl --location --silent --show-error --fail \
    --retry 2 --retry-delay 2 --max-time 180 \
    "$media_url" -o "$output"

  python3 - "$output" "$expected" <<'PY'
import os
import sys

path, expected = sys.argv[1], sys.argv[2]
size = os.path.getsize(path)
if size < 1024:
    raise SystemExit(f"Downloaded file is too small: {size} bytes")
with open(path, "rb") as stream:
    head = stream.read(128)
if expected == "mp4":
    valid = b"ftyp" in head[:32]
else:
    valid = head.startswith(b"ID3") or (
        len(head) >= 2 and head[0] == 0xFF and (head[1] & 0xE0) == 0xE0
    )
if not valid:
    raise SystemExit(f"Downloaded payload is not a recognizable {expected.upper()} file")
print(f"Validated {expected.upper()}: {size} bytes")
PY
}

VIDEO_PAYLOAD="$(jq -nc --arg url "$TEST_VIDEO_URL" '{url:$url, videoQuality:"360", alwaysProxy:true, filenameStyle:"basic"}')"
AUDIO_PAYLOAD="$(jq -nc --arg url "$TEST_VIDEO_URL" '{url:$url, downloadMode:"audio", audioFormat:"mp3", alwaysProxy:true, filenameStyle:"basic"}')"

request_and_download "video" "$VIDEO_PAYLOAD" "mp4"
request_and_download "audio" "$AUDIO_PAYLOAD" "mp3"

echo "Cobalt isolated smoke test passed for MP4 and MP3."
