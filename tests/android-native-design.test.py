from pathlib import Path

source = Path("android/app/src/main/java/com/nadirinfograph/dzagent/ComposeActivity.kt").read_text(encoding="utf-8")
workflow = Path(".github/workflows/build-dz-agent-android-apk.yml").read_text(encoding="utf-8")
gradle = Path("android/app/build.gradle").read_text(encoding="utf-8")

# Remove only the redundant standalone chat destination; keep DZ CHAT and the agent route intact.
assert 'Destination("▤", "المحادثة", "واجهة الدردشة", "/chat"' not in source
assert 'DrawerItem("◉", "المحادثة", "/chat")' not in source
assert 'Destination("◉", "DZ CHAT", "محادثات مباشرة", "/dzchat"' in source
assert 'Destination("✦", "DZ AGENT", "المساعد الذكي", "/dz-agent"' in source

# The weekday has its own Arabic calligraphic font and is localized with vocalization.
assert 'tag = "day-script"' in source
assert 'getDayScriptTypeface()' in source
assert 'ArefRuqaa-Regular.ttf' in source
assert 'الخَمِيس' in source
assert 'ofl/arefruqaa/ArefRuqaa-Regular.ttf' in workflow
assert 'arefruqaa' in workflow and 'for family in' in workflow

# Check the refreshed home visual hierarchy and release identity.
assert 'heroTop.visibility = View.VISIBLE' in source
assert 'card.elevation = dp(3).toFloat()' in source

assert "versionCode 16" in gradle
assert "versionName '1.4.11'" in gradle

# Theme changes are propagated to native header actions, drawer, and bottom navigation.
assert 'applyShellChromeTheme(i)' in source
assert 'tag = "dz-shell-action"' in source
assert 'private fun applyDrawerTheme(index: Int)' in source
assert 'activeSurface' in source and 'iconSurface' in source
assert 'private fun applyBottomBarTheme(index: Int)' in source
assert 'dz-home-dashboard' in source
assert 'dz-home-clock-panel' in source
assert 'dz-home-today-row' in source
assert 'dz-home-metric-card' in source
assert 'clock-script-primary' in source and 'clock-script-secondary' in source
assert 'dz-home-service-icon-frame' in source
assert 'applyHomePanelTheme(i)' in source

# Typography controls independently persist the weekday and clock fonts.
assert 'showDayFontPicker()' in source
assert 'showClockFontPicker()' in source
assert 'getString("day-font", "thuluth")' in source
assert 'getString("clock-font", "orbitron")' in source
assert 'clock-script-primary' in source and 'clock-script-secondary' in source
assert 'ArefRuqaa-Regular.ttf' in source

# Rounded Material iconography and Algerian zellige ornament are included.
assert 'MaterialSymbolsRounded.ttf' in source
assert 'MaterialSymbolsRounded[FILL,GRAD,opsz,wght].ttf' in workflow
assert 'instantiateVariableFont' in workflow
assert "'wght': 500" in workflow
assert 'createZelligeDivider()' in source
assert 'زخرفة زليج جزائري' in source
assert 'getString("service-icons", "material")' in source
assert 'showAppIconPicker()' in source
assert 'LauncherZelligeEmerald' in Path("android/app/src/main/AndroidManifest.xml").read_text(encoding="utf-8")
assert "cornerRadius = dp(19).toFloat()" in source
assert "todayRow, LinearLayout.LayoutParams(-1, dp(64))" in source

print("Android native design checks passed")

# Fit the calligraphic weekday within its row and verify the animated navigation FAB.
assert 'androidx.core.widget.TextViewCompat.setAutoSizeTextTypeUniformWithConfiguration(this, dp(20), dp(34), dp(1)' in source
assert 'LinearLayout.LayoutParams(0, dp(56), 1f)' in source
assert 'LaylaThuluthRegular.ttf' in source and 'day-font", "thuluth"' in source
assert 'Layla Thuluth — خط الثلث الحقيقي (افتراضي)' in source
assert 'Katibeh-Regular.ttf' in source and 'katibeh' in source
assert 'LaylaThuluthRegular.ttf' in workflow and 'OFL-LaylaThuluth.txt' in workflow
assert 'Orbitron-Variable.ttf' in source and 'ShareTechMono-Regular.ttf' in source
assert 'createNavigationFab()' in source
assert 'expandNavigationFab()' in source and 'collapseNavigationFab()' in source
assert 'R.drawable.ic_fab_back' in source and 'R.drawable.ic_fab_forward' in source and 'R.drawable.ic_fab_refresh' in source
assert 'window.statusBarColor = base' in source
assert 'Katibeh-Regular.ttf' in workflow and 'Orbitron%5Bwght%5D.ttf' in workflow
assert 'ShareTechMono-Regular.ttf' in workflow

assert 'androidx.core.widget.TextViewCompat.setAutoSizeTextTypeUniformWithConfiguration' in source

# CI coverage for the latest Android source revision.

# Validate this feature branch head in CI.

# Regression checks for the navigation FAB and drawer iconography.
assert 'fontFeatureSettings = "\'liga\'"' in source
assert 'includeFontPadding = false' in source
assert 'dz-drawer-app-logo' in source and 'setImageResource(R.mipmap.ic_launcher)' in source
assert 'dz-drawer-facebook-brand-icon' in source
assert 'R.drawable.ic_facebook_brand' in source
facebook_icon = Path("android/app/src/main/res/drawable/ic_facebook_brand.xml").read_text(encoding="utf-8")
assert 'android:pathData=' in facebook_icon and '#FFFFFFFF' in facebook_icon
assert 'dz-drawer-notification-badge' in source
assert 'textSize = 9f' in source
assert '9+' in source
assert 'refreshNotificationBadge()' in source
assert 'notificationWrap.addView(notificationBadge' in source
assert 'private lateinit var notificationButton: android.widget.ImageView' in source
assert 'R.drawable.ic_notification_bell' in source
assert 'notificationWrap.addView(notificationButton, FrameLayout.LayoutParams(dp(40), dp(40), android.view.Gravity.CENTER))' in source
assert 'FrameLayout.LayoutParams(dp(16), dp(16), android.view.Gravity.TOP or android.view.Gravity.END)' in source
assert 'drawerLinks.addView(notificationWrap, LinearLayout.LayoutParams(dp(46), dp(40))' in source
assert 'text = "notifications"' not in source
bell_icon = Path("android/app/src/main/res/drawable/ic_notification_bell.xml").read_text(encoding="utf-8")
assert '<vector' in bell_icon and 'android:pathData=' in bell_icon
assert 'android:width="18dp"' in facebook_icon and 'android:height="22dp"' in facebook_icon
assert 'drawerLinks.addView(fbLink, LinearLayout.LayoutParams(dp(40), dp(40))' in source
# FAB uses dedicated vector drawables, never Material Symbols ligature text.
assert 'setImageResource(R.drawable.ic_fab_explore)' in source
assert 'setImageResource(drawable)' in source
assert 'text = "explore"' not in source
assert 'mini("arrow_forward"' not in source and 'mini("arrow_back"' not in source
assert 'R.drawable.ic_fab_back' in source
assert 'R.drawable.ic_fab_forward' in source
assert 'R.drawable.ic_fab_refresh' in source
for icon_name in ("ic_fab_explore.xml", "ic_fab_back.xml", "ic_fab_forward.xml", "ic_fab_refresh.xml"):
    icon_path = Path("android/app/src/main/res/drawable") / icon_name
    assert icon_path.exists(), f"Missing FAB vector drawable: {icon_name}"
    icon_xml = icon_path.read_text(encoding="utf-8")
    assert '<vector' in icon_xml and 'android:pathData=' in icon_xml

# Native background media: foreground service, MediaSession, lock-screen controls and persistent mini-player.
media_service = Path("android/app/src/main/java/com/nadirinfograph/dzagent/DZMediaSessionService.kt").read_text(encoding="utf-8")
manifest = Path("android/app/src/main/AndroidManifest.xml").read_text(encoding="utf-8")
assert "androidx.media3:media3-exoplayer:1.5.1" in gradle
assert "androidx.media3:media3-session:1.5.1" in gradle
assert "FOREGROUND_SERVICE_MEDIA_PLAYBACK" in manifest and "WAKE_LOCK" in manifest
assert 'android:name=".DZMediaSessionService"' in manifest
assert 'android:foregroundServiceType="mediaPlayback"' in manifest
assert "MediaSessionService" in media_service and "ExoPlayer.Builder(this)" in media_service
assert "MediaSession.Builder(this, exo)" in media_service
assert "setWakeMode(C.WAKE_MODE_NETWORK)" in media_service
assert "ACTION_STOP" in media_service and "stopForeground(STOP_FOREGROUND_REMOVE)" in media_service
assert "setSessionActivity" in media_service
assert "createMediaMiniPlayer()" in source and 'dz-native-media-mini-player' in source
assert "installMediaHooks(view)" in source and "DZMediaBridge" in source
assert "ACTION_STOP" in source and "ACTION_PAUSE" in source and "ACTION_RESUME" in source

# WebView media bridge covers HTML5 audio/video and keeps YouTube playback in its own player.
assert "el.tagName==='AUDIO'?'audio':'video'" in source
assert "document.querySelectorAll('audio,video')" in source
assert "fun onWebMediaState(state: String, kind: String, title: String)" in source
assert "window.__dzNativeMediaCommand" in source
assert "playVideo" in source and "pauseVideo" in source
assert "youtube(-nocookie)?\\.com" in source
assert 'if (mediaMode == "web")' in source
assert 'webView.evaluateJavascript("window.__dzNativeMediaCommand' in source
assert "kind==='audio'" in source
assert "Video/YouTube stays in WebView" in source

# Ensure the bottom navigation is attached before the mini-player reorders it.
assert source.index("shell.addView(bottomBar, LinearLayout.LayoutParams(-1, dp(64)))") < source.index("createMediaMiniPlayer()")
