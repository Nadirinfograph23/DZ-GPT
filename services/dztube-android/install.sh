#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

echo "=== DZTube local downloader for Termux ==="
pkg update -y
pkg install -y python python-pip ffmpeg nodejs curl
python -m pip install --upgrade --break-system-packages "yt-dlp[default]"

mkdir -p "$HOME/dztube-local"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cp "$SCRIPT_DIR/server.py" "$HOME/dztube-local/server.py"

cat > "$HOME/dztube-local/start.sh" <<'START'
#!/data/data/com.termux/files/usr/bin/bash
set -e
termux-wake-lock 2>/dev/null || true
python "$HOME/dztube-local/server.py"
START
chmod +x "$HOME/dztube-local/start.sh"

echo
echo "Installation complete."
echo "1) Run: termux-setup-storage"
echo "2) Start the local engine: ~/dztube-local/start.sh"
echo "3) Keep this Termux session running while downloading in DZTube."
echo "4) Test in your browser: http://127.0.0.1:8765/health"
