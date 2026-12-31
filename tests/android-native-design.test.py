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

assert "versionCode 13" in gradle
assert "versionName '1.4.7'" in gradle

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
assert 'getString("day-font", "aref")' in source
assert 'getString("clock-font", "montserrat")' in source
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
