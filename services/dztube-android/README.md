# DZTube local Android downloader (Termux)

This is the free, device-local download engine for Android. It runs yt-dlp + FFmpeg on the user's phone, not on Cloudflare or a third-party public downloader. YouTube sees the phone's normal internet connection rather than a shared datacenter IP.

## Install

1. Install **Termux from F-Droid or the official Termux GitHub releases**. Do not use the abandoned Play Store build.
2. In Termux, clone the project branch containing this service:
   ```sh
   pkg install -y git
   git clone --depth 1 --branch codex/dztube-termux-local-engine https://github.com/Nadirinfograph23/DZ-GPT.git ~/DZ-GPT
   cd ~/DZ-GPT/services/dztube-android
   ```
3. Install the engine and grant storage access:
   ```sh
   bash install.sh
   termux-setup-storage
   ```
4. Start the local engine:
   ```sh
   ~/dztube-local/start.sh
   ```
5. Leave Termux running while downloading. Open `http://127.0.0.1:8765/health` in the same Android browser; it should show `ok: true`.
6. Return to `https://dzagent.app` and use DZTube normally. If the main download and free online fallback fail, DZTube tries the local Termux engine.

## Supported formats

- MP4: up to the selected quality, including 144p fallback, merged with FFmpeg.
- MP3: audio extraction and conversion using FFmpeg.
- Individual YouTube videos only; playlists and non-YouTube hosts are rejected.
- One active local download at a time to avoid exhausting phone memory/storage.

## Security and privacy

- Binds only to `127.0.0.1`, never to the LAN or public internet.
- Accepts browser origins only from `https://dzagent.app` and `https://www.dzagent.app`.
- Allows only YouTube video URLs and fixed output formats.
- No cookies, YouTube account login, or third-party public proxy is used.
- Downloaded files are streamed from a temporary folder and removed automatically after transfer.
- Do not change the bind address to `0.0.0.0`.

## Android/browser limitations

The browser must allow the site to contact loopback/local network services. If Android Chrome or another browser asks for local network access, approve it for DZ Agent. Some embedded browsers or older WebViews may block this request; in that case open dzagent.app in an up-to-date Chrome-based browser. Keep Termux in the foreground if the phone's battery manager kills background processes.

The local engine is free and does not depend on a cloud VM, but it is available only while Termux is running on this phone. YouTube may still change its extraction requirements or restrict individual videos. Update yt-dlp regularly with:
```sh
python -m pip install --upgrade --break-system-packages "yt-dlp[default]"
```
