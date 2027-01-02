#!/usr/bin/env python3
"""Static regression checks for the Android unified media integration."""

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GRADLE = (ROOT / "android/app/build.gradle").read_text(encoding="utf-8")
MANIFEST = (ROOT / "android/app/src/main/AndroidManifest.xml").read_text(encoding="utf-8")
SERVICE = (ROOT / "android/app/src/main/java/com/nadirinfograph/dzagent/DZMediaSessionService.kt").read_text(encoding="utf-8")
ACTIVITY = (ROOT / "android/app/src/main/java/com/nadirinfograph/dzagent/ComposeActivity.kt").read_text(encoding="utf-8")
HOOK_START = ACTIVITY.index("private fun installMediaHooks(view: WebView)")
HOOK_END = ACTIVITY.index("private inner class DZMediaBridge", HOOK_START)
MEDIA_HOOK = ACTIVITY[HOOK_START:HOOK_END]

checks = {
    "Media3 HLS module is included": "media3-exoplayer-hls:1.5.1" in GRADLE,
    "MediaSessionService owns native playback": "class DZMediaSessionService : MediaSessionService()" in SERVICE,
    "native playback handles Android audio focus": "setAudioAttributes(AudioAttributes.DEFAULT, true)" in SERVICE,
    "15-second native seek controls are configured": "setSeekBackIncrementMs(SEEK_INCREMENT_MS)" in SERVICE and "setSeekForwardIncrementMs(SEEK_INCREMENT_MS)" in SERVICE,
    "native playback notification service is declared": 'android:foregroundServiceType="mediaPlayback"' in MANIFEST and "androidx.media3.session.MediaSessionService" in MANIFEST,
    "detached Audio() instances are intercepted": "HTMLMediaElement.prototype" in ACTIVITY and "transferAudio(this)" in ACTIVITY,
    "radio and DZ Tube stream metadata can be forwarded": "onAudioPlay(src,title,source)" in ACTIVITY,
    "native and page pause/resume states are synchronized": "onAudioPause()" in ACTIVITY and "onAudioResume()" in ACTIVITY,
    "site mini-player bars are hidden while native controls own playback": ".mini-player,.rmp-bar" in ACTIVITY,
    "YouTube iframe state never triggers native mini-player ownership": "if(kind==='youtube'||kind==='video')return;" in MEDIA_HOOK,
    "native bridge rejects YouTube/video state broadcasts": 'if (kind == "youtube" || kind == "video") return' in ACTIVITY,
    "mini-player exposes backward and forward seek": "ACTION_SEEK_BACK" in ACTIVITY and "ACTION_SEEK_FORWARD" in ACTIVITY,
    "native close releases the page media bridge": "__dzNativeMediaRelease" in ACTIVITY,
    "media bridge avoids modern-only JavaScript syntax for Android 6 WebView": "??data.info" not in ACTIVITY and "searchParams" not in ACTIVITY,
    "media bridge does not rely on NodeList.forEach": "document.querySelectorAll('audio,video').forEach" not in MEDIA_HOOK and "addedNodes.forEach" not in MEDIA_HOOK and "Array.prototype.forEach.call" in MEDIA_HOOK,
}

for label, ok in checks.items():
    print(f"{'PASS' if ok else 'FAIL'}: {label}")

if not all(checks.values()):
    raise SystemExit(1)

print(f"Validated {len(checks)} unified-media invariants.")
