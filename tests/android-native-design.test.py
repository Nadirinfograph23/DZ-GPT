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
assert "versionCode 12" in gradle
assert "versionName '1.4.6'" in gradle
assert "cornerRadius = dp(19).toFloat()" in source
assert "todayRow, LinearLayout.LayoutParams(-1, dp(64))" in source

print("Android native design checks passed")
