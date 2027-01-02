package com.nadirinfograph.dzagent

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color as AndroidColor
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import android.net.Uri
import android.os.Bundle
import android.os.Build
import android.view.View
import android.view.MotionEvent
import android.webkit.CookieManager
import android.app.DownloadManager
import android.os.Environment
import android.webkit.URLUtil
import android.webkit.GeolocationPermissions
import android.webkit.PermissionRequest
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.TextView
import android.widget.Toast
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.messaging.FirebaseMessaging
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class ComposeActivity : Activity() {
    private lateinit var root: FrameLayout
    private lateinit var shell: LinearLayout
    private lateinit var homePanel: LinearLayout
    private lateinit var bottomBar: LinearLayout
    private lateinit var drawer: LinearLayout
    private lateinit var drawerScrim: View
    private lateinit var agentHistoryButton: TextView
    private lateinit var agentNewChatButton: TextView
    private lateinit var homeButton: TextView
    private lateinit var homeFacebookButton: TextView
    private lateinit var homeCertificateButton: TextView
    private lateinit var homeChatButton: TextView
    private lateinit var notificationButton: android.widget.ImageView
    private var notificationBadge: TextView? = null
    private lateinit var headerNotificationButton: TextView
    private var currentRoute = "/"
    private lateinit var webView: WebView
    private var mediaMiniPlayer: LinearLayout? = null
    private var mediaTitleLabel: TextView? = null
    private var mediaPlayButton: TextView? = null
    private var mediaReceiver: android.content.BroadcastReceiver? = null
    // Native audio is owned by Media3; embedded YouTube video remains in WebView.
    @Volatile private var mediaMode: String = "native"
    @Volatile private var nativeAudioActive: Boolean = false
    private lateinit var loading: ProgressBar
    private lateinit var offlinePanel: LinearLayout
    private var fileChooserCallback: android.webkit.ValueCallback<Array<Uri>>? = null
    private var pendingGeoOrigin: String? = null
    private var pendingGeoCallback: GeolocationPermissions.Callback? = null
    private var pendingWebPermission: PermissionRequest? = null
    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null
    private var lastMainFrameError = false
    private var refreshFab: FrameLayout? = null
    private var fabMainButton: android.widget.ImageView? = null
    private var fabExpanded = false
    private lateinit var loadingOverlay: LinearLayout
    private var splashOverlay: FrameLayout? = null
    private var splashLogo: View? = null
    private var splashRing: View? = null
    private var splashTitle: TextView? = null
    private var splashSubtitle: TextView? = null
    private var pendingRenameDownloadId: Long? = null
    private var pendingRenameSource: Uri? = null
    private var pendingRenameMime: String = "application/octet-stream"
    private var activeThemeIndex = 0
    private var nativeHeader: LinearLayout? = null
    private var clockLabel: TextView? = null
    private var clockSecondsLabel: TextView? = null
    private var dateLabel: TextView? = null
    private var analogClockView: android.widget.AnalogClock? = null
    private var weatherLabel: TextView? = null
    private var weatherDetailLabel: TextView? = null
    private var weatherCityLabel: TextView? = null
    private var prayerLabel: TextView? = null
    private var prayerDetailLabel: TextView? = null
    private var prayerCityLabel: TextView? = null
    private var cityLocationButton: TextView? = null
    private var cachedArabicTypeface: android.graphics.Typeface? = null
    private var cachedLatinTypeface: android.graphics.Typeface? = null
    private var cachedDayScriptTypeface: android.graphics.Typeface? = null
    private var cachedClockTypeface: android.graphics.Typeface? = null
    private var cachedMaterialIconTypeface: android.graphics.Typeface? = null
    private var cachedArabicFontBase64: String? = null
    private var cachedLatinFontBase64: String? = null
    private var dashboardRequestId: Long = 0L
    private val dashboardHandler = android.os.Handler(android.os.Looper.getMainLooper())
    private val clockTicker = object : Runnable { override fun run() { val now = java.util.Date(); clockLabel?.text = java.text.SimpleDateFormat("HH:mm", java.util.Locale.getDefault()).format(now); clockSecondsLabel?.text = java.text.SimpleDateFormat("ss", java.util.Locale.US).format(now); dateLabel?.text = java.text.SimpleDateFormat("dd MMMM yyyy", java.util.Locale(currentLanguage())).format(now); dashboardHandler.postDelayed(this, 1000L) } }

    private val networkCallback = object : ConnectivityManager.NetworkCallback() {
        override fun onAvailable(network: Network) {
            runOnUiThread {
                if (lastMainFrameError) {
                    lastMainFrameError = false
                    offlinePanel.visibility = View.GONE
                    if (currentRoute != "/") webView.loadUrl("https://dzagent.app" + currentRoute + "?dzapp=android")
                }
            }
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val shellBase = AndroidColor.rgb(9, 17, 30)
        window.statusBarColor = AndroidColor.TRANSPARENT
        window.navigationBarColor = shellBase
        window.decorView.systemUiVisibility = View.SYSTEM_UI_FLAG_LAYOUT_STABLE or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.isNavigationBarContrastEnforced = false
            window.isStatusBarContrastEnforced = false
        }

        root = FrameLayout(this).apply {
            setBackgroundColor(shellBase)
            // Android 15 enforces edge-to-edge for target SDK 35. Keep all native
            // chrome below the status bar and above the gesture/navigation area.
            ViewCompat.setOnApplyWindowInsetsListener(this) { view, insets ->
                val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
                view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
                insets
            }
            ViewCompat.requestApplyInsets(this)
        }
        webView = WebView(this).apply {
            setBackgroundColor(AndroidColor.rgb(8, 12, 18))
            setLayerType(View.LAYER_TYPE_HARDWARE, null)
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                loadsImagesAutomatically = true
                javaScriptCanOpenWindowsAutomatically = true
                setSupportMultipleWindows(true)
                mediaPlaybackRequiresUserGesture = false
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                allowFileAccess = false
                allowContentAccess = true
                builtInZoomControls = false
                displayZoomControls = false
                loadWithOverviewMode = true
                useWideViewPort = true
                setGeolocationEnabled(true)
                cacheMode = WebSettings.LOAD_DEFAULT
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) safeBrowsingEnabled = true
            }
            CookieManager.getInstance().setAcceptCookie(true)
            CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)
            webChromeClient = AgentChromeClient()
            webViewClient = AgentWebViewClient()
            addJavascriptInterface(DZMediaBridge(), "DZMedia")
            setDownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
                try {
                    val downloadUri = Uri.parse(url)
                    if (downloadUri.scheme != "https" && downloadUri.scheme != "http") {
                        Toast.makeText(this@ComposeActivity, tr("نوع رابط التنزيل غير مدعوم"), Toast.LENGTH_SHORT).show()
                        return@setDownloadListener
                    }
                    val name = URLUtil.guessFileName(url, contentDisposition, mimeType)
                    val request = DownloadManager.Request(downloadUri)
                        .setMimeType(mimeType)
                        .addRequestHeader("User-Agent", userAgent)
                        .setTitle(name)
                        .setDescription(tr("تنزيل من DZ AGENT"))
                        .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                        .setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, name)
                    CookieManager.getInstance().getCookie(url)?.takeIf { it.isNotBlank() }?.let {
                        request.addRequestHeader("Cookie", it)
                    }
                    webView.url?.takeIf { it.startsWith("https://") }?.let {
                        request.addRequestHeader("Referer", it)
                    }
                    (getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager).enqueue(request)
                    Toast.makeText(this@ComposeActivity, tr("بدأ التنزيل — تابع حالته من الإشعارات"), Toast.LENGTH_LONG).show()
                } catch (_: Exception) {
                    Toast.makeText(this@ComposeActivity, tr("تعذّر بدء التنزيل"), Toast.LENGTH_SHORT).show()
                }
            }
        }

        loading = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            isIndeterminate = false
            max = 100
            progress = 0
        }
        offlinePanel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.CENTER
            setPadding(dp(28), dp(24), dp(28), dp(24))
            setBackgroundColor(AndroidColor.rgb(8, 12, 18))
            visibility = View.GONE
            addView(TextView(this@ComposeActivity).apply {
                text = "تعذّر الاتصال بـ DZ AGENT"
                textSize = 20f
                setTextColor(AndroidColor.WHITE)
                gravity = android.view.Gravity.CENTER
            }, LinearLayout.LayoutParams(-1, -2))
            addView(TextView(this@ComposeActivity).apply {
                text = "تحقق من اتصال الإنترنت ثم أعد المحاولة. عند عودة الاتصال ستتمكن من استخدام الموقع بكامل وظائفه."
                textSize = 14f
                setTextColor(AndroidColor.LTGRAY)
                gravity = android.view.Gravity.CENTER
                setPadding(0, dp(12), 0, dp(18))
            }, LinearLayout.LayoutParams(-1, -2))
            addView(Button(this@ComposeActivity).apply {
                text = "إعادة المحاولة"
                setOnClickListener {
                    if (isOnline()) {
                        visibility = View.GONE
                        lastMainFrameError = false
                        if (currentRoute == "/") navigate("/") else webView.loadUrl("https://dzagent.app" + currentRoute + "?dzapp=android")
                    } else {
                        Toast.makeText(this@ComposeActivity, "لا يوجد اتصال بالإنترنت", Toast.LENGTH_SHORT).show()
                    }
                }
            }, LinearLayout.LayoutParams(-2, -2))
        }

        shell = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(AndroidColor.rgb(8, 12, 18))
        }
        val header = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
            setPadding(dp(14), dp(9), dp(14), dp(9))
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.LEFT_RIGHT,
                intArrayOf(0xFF101E33.toInt(), 0xFF0B1525.toInt())
            )
        }
        val menuButton = createShellAction("☰", "فتح القائمة") { openDrawer() }
        header.addView(menuButton, LinearLayout.LayoutParams(dp(44), dp(44)))

        val brand = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
            setPadding(dp(10), 0, dp(4), 0)
        }
        val brandText = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.CENTER_VERTICAL
            setPadding(dp(10), 0, 0, 0)
        }
        brandText.addView(TextView(this).apply {
            text = "DZ AGENT"
            textSize = 16f
            letterSpacing = 0.04f
            setTextColor(AndroidColor.WHITE)
            typeface = android.graphics.Typeface.DEFAULT_BOLD
        })
        brandText.addView(TextView(this).apply {
            text = ""
            textSize = 10f
            setTextColor(0xFFAAB8CC.toInt())
        })
        header.addView(brand, LinearLayout.LayoutParams(0, -2, 1f))

        val actions = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER
        }
        agentHistoryButton = createShellAction("☷", "سجل المحادثات") {
            webView.evaluateJavascript("document.querySelector('.dza-menu-btn')?.click()", null)
        }.apply { visibility = View.GONE }
        agentNewChatButton = createShellAction("＋", "محادثة جديدة") {
            webView.evaluateJavascript("document.querySelector('.dz-refresh-chat-btn')?.click()", null)
        }.apply { textSize = 25f; visibility = View.GONE }
        homeFacebookButton = createShellAction("f", "صفحة المطور على Facebook") {
            openFacebookPage()
        }.apply { textSize = 20f; visibility = View.GONE }
        homeCertificateButton = createShellAction("★", "شهادة DZ AGENT") {
            navigate("/certificate")
        }.apply { visibility = View.GONE }
        homeChatButton = createShellAction("▤", "DZ CHAT") {
            navigate("/dzchat")
        }.apply { visibility = View.GONE }
        homeButton = createShellAction("⌂", "الرئيسية") { navigate("/") }
        val settingsButton = createShellAction("⚙", "إعدادات التطبيق") { showSettings() }
        headerNotificationButton = createShellAction("🔔", "الإشعارات والرسائل") { showInbox() }.apply { textSize = 22f }
        actions.addView(headerNotificationButton, LinearLayout.LayoutParams(dp(44), dp(44)))
        actions.addView(homeFacebookButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(homeCertificateButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(homeChatButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(agentHistoryButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(agentNewChatButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(homeButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(settingsButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        header.addView(actions, LinearLayout.LayoutParams(-2, dp(44)))
        nativeHeader = header
        shell.addView(header, LinearLayout.LayoutParams(-1, dp(66)))

        val content = FrameLayout(this)
        homePanel = createHomePanel()
        content.addView(webView, FrameLayout.LayoutParams(-1, -1))
        content.addView(homePanel, FrameLayout.LayoutParams(-1, -1))
        loadingOverlay = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.CENTER
            setPadding(dp(26), dp(22), dp(26), dp(22))
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xF0101E33.toInt())
                cornerRadius = dp(22).toFloat()
                setStroke(dp(1), 0xFFD7B56D.toInt())
            }
            elevation = dp(12).toFloat()
            visibility = View.GONE
            alpha = 0f
            addView(TextView(this@ComposeActivity).apply {
                text = "DZ AGENT"
                textSize = 17f
                letterSpacing = 0.12f
                typeface = android.graphics.Typeface.DEFAULT_BOLD
                setTextColor(0xFFE8C47B.toInt())
                gravity = android.view.Gravity.CENTER
                setPadding(0, dp(12), 0, dp(5))
            })
            addView(TextView(this@ComposeActivity).apply {
                text = "جارٍ تحضير تجربتك..."
                textSize = 13f
                setTextColor(0xFFD3DCE9.toInt())
                gravity = android.view.Gravity.CENTER
            })
            addView(ProgressBar(this@ComposeActivity).apply {
                isIndeterminate = true
                indeterminateTintList = android.content.res.ColorStateList.valueOf(0xFFD7B56D.toInt())
            }, LinearLayout.LayoutParams(dp(116), dp(4)).apply { topMargin = dp(18) })
        }
        content.addView(loadingOverlay, FrameLayout.LayoutParams(-2, -2, android.view.Gravity.CENTER))
        shell.addView(content, LinearLayout.LayoutParams(-1, 0, 1f))
        shell.addView(loading, LinearLayout.LayoutParams(-1, dp(3)))
        bottomBar = createBottomBar()
        shell.addView(bottomBar, LinearLayout.LayoutParams(-1, dp(64)))
        createMediaMiniPlayer()
        root.addView(shell, FrameLayout.LayoutParams(-1, -1))
        applySavedTheme()
        applySavedBrightness()
        refreshClockStyle()
        dashboardHandler.post(clockTicker)
        refreshDashboardData()
        content.addView(offlinePanel, FrameLayout.LayoutParams(-1, -1))

        drawerScrim = View(this).apply {
            setBackgroundColor(0x99000000.toInt())
            visibility = View.GONE
            setOnClickListener { closeDrawer() }
        }
        root.addView(drawerScrim, FrameLayout.LayoutParams(-1, -1))
        drawer = createDrawer()
        val drawerParams = FrameLayout.LayoutParams(dp(292), -1, android.view.Gravity.START)
        drawerParams.marginEnd = dp(40)
        root.addView(drawer, drawerParams)
        drawer.visibility = View.GONE
        applyTheme(getSharedPreferences("dz-agent-app", 0).getInt("theme", 0))
        refreshFab = createNavigationFab()
        root.addView(refreshFab, FrameLayout.LayoutParams(dp(58), dp(58), android.view.Gravity.BOTTOM or android.view.Gravity.END).apply {
            marginEnd = dp(16); bottomMargin = dp(82)
        })
        val initialSplash = createSplashOverlay()
        splashOverlay = initialSplash
        root.addView(initialSplash, FrameLayout.LayoutParams(-1, -1))
        setContentView(root)
        playSplashEntrance()
        root.postDelayed({ dismissSplashOverlay() }, 2450L)
        androidx.core.view.WindowInsetsControllerCompat(window, root).apply {
            isAppearanceLightStatusBars = (activeThemeIndex == 3)
            isAppearanceLightNavigationBars = (activeThemeIndex == 3)
        }
        ViewCompat.requestApplyInsets(root)
        root.postDelayed({ showOnboardingStep(0) }, 2900L)

        if (savedInstanceState != null) {
            currentRoute = savedInstanceState.getString("currentRoute", "/") ?: "/"
            val restored = webView.restoreState(savedInstanceState)
            if (currentRoute == "/" || restored == null) navigate("/") else {
                refreshHeaderActions()
                refreshBottomBar()
                homePanel.visibility = View.GONE
                webView.visibility = View.VISIBLE
            }
        } else {
            navigate("/")
        }

        try {
            val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
            cm.registerNetworkCallback(NetworkRequest.Builder().addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET).build(), networkCallback)
        } catch (_: Exception) { }
        localizeNativeUi()
        root.post { applyTheme(activeThemeIndex) }
        initializeFirebaseIdentity()
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
            ContextCompat.checkSelfPermission(this, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), NOTIFICATION_REQUEST)
        }
    }




    override fun onResume() {
        super.onResume()
        if (::webView.isInitialized && !isFinishing && !isDestroyed) {
            refreshDashboardData()
            if (FirebaseAuth.getInstance().currentUser != null) registerCurrentPushToken()
        }
    }

    // Establish a Firebase anonymous identity for this installation. Push tokens are
    // registered with the authenticated Cloudflare endpoint after Firebase identity is ready.
    private fun initializeFirebaseIdentity() {
        val auth = FirebaseAuth.getInstance()
        val user = auth.currentUser
        if (user != null) {
            getSharedPreferences("dz-agent-app", Context.MODE_PRIVATE)
                .edit().putString("firebase-anonymous-uid", user.uid).apply()
            registerCurrentPushToken()
            return
        }
        auth.signInAnonymously()
            .addOnSuccessListener { result ->
                result.user?.uid?.let { uid ->
                    getSharedPreferences("dz-agent-app", Context.MODE_PRIVATE)
                        .edit().putString("firebase-anonymous-uid", uid).apply()
                    registerCurrentPushToken()
                }
            }
            .addOnFailureListener { error ->
                android.util.Log.w("DZAgentFirebase", "Anonymous sign-in unavailable", error)
            }
    }


    private fun registerCurrentPushToken() {
        FirebaseMessaging.getInstance().token
            .addOnSuccessListener { token -> PushTokenRegistrar.register(this, token) }
            .addOnFailureListener { error ->
                android.util.Log.w("DZAgentFirebase", "Could not obtain FCM token", error)
            }
    }

    private fun showOnboardingStep(step: Int) {
        val prefs = getSharedPreferences("dz-agent-app", Context.MODE_PRIVATE)
        if (prefs.getBoolean("dz-onboarding-v2", false) || isFinishing || isDestroyed) return
        val steps = listOf(
            Triple("مرحباً بك في DZ AGENT 🇩🇿", "أول منصة ذكاء اصطناعي جزائرية — تفهم الدارجة والعربية والفرنسية.\\nاسأل بلغتك المفضلة.", "✨"),
            Triple("بنّاء المواقع بالـ AI", "أنشئ موقعاً احترافياً كاملاً، ثم احفظه أو حمّله مباشرة.", "🌐"),
            Triple("أخبار الجزائر المباشرة", "تابع آخر الأخبار والمستجدات من مصادر متعددة عبر DZ AGENT.", "📊"),
            Triple("القرآن الكريم + الأدوات", "استكشف القرآن والأذكار والأدوات الذكية واستخراج النصوص من الصور وأكثر.", "📚"),
            Triple("أنت جاهز! ابدأ الآن", "اختر أي قسم من الصفحة الرئيسية، أو افتح المساعد الذكي لبدء محادثتك.", "🛠")
        )
        val item = steps[step.coerceIn(0, steps.lastIndex)]
        val builder = android.app.AlertDialog.Builder(this)
            .setTitle(item.third + "  " + tr(item.first))
            .setMessage(tr(item.second))
            .setCancelable(false)
            .setPositiveButton(tr(if (step == steps.lastIndex) "ابدأ الآن 🚀" else "التالي  ›")) { _, _ ->
                if (step == steps.lastIndex) prefs.edit().putBoolean("dz-onboarding-v2", true).apply()
                else showOnboardingStep(step + 1)
            }
        if (step > 0) {
            builder.setNegativeButton(tr("‹ السابق")) { _, _ -> showOnboardingStep(step - 1) }
        } else {
            builder.setNegativeButton(tr("تخطّي")) { _, _ ->
                prefs.edit().putBoolean("dz-onboarding-v2", true).apply()
            }
        }
        val welcomeDialog = builder.show()
        styleDialog(welcomeDialog)
    }

    private fun createHomePanel(): LinearLayout {
        val scroll = android.widget.ScrollView(this).apply {
            tag = "dz-home-scroll"
            isFillViewport = true
            clipToPadding = false
            setBackgroundColor(0xFF091321.toInt())
        }
        val body = LinearLayout(this).apply {
            tag = "dz-home-body"
            orientation = LinearLayout.VERTICAL
            setPadding(dp(16), dp(16), dp(16), dp(24))
            setBackgroundColor(0xFF091321.toInt())
        }

        val hero = LinearLayout(this).apply {
            tag = "dz-home-hero"
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.RIGHT
            setPadding(dp(20), dp(20), dp(20), dp(18))
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TL_BR,
                intArrayOf(0xFF1D4770.toInt(), 0xFF142B46.toInt(), 0xFF101C2E.toInt())
            ).apply {
                cornerRadius = dp(22).toFloat()
                setStroke(dp(1), 0xFF345A80.toInt())
            }
        }
        val heroTop = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
        }
        val heroBadge = TextView(this).apply {
            text = ""
            textSize = 10f
            setTextColor(0xFFFFD98A.toInt())
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0x332C5680)
                cornerRadius = dp(20).toFloat()
                setStroke(dp(1), 0x665F83A8)
            }
            setPadding(dp(10), dp(6), dp(10), dp(6))
        }
        heroBadge.text = "تجربة ذكية متكاملة"
        heroTop.visibility = View.VISIBLE
        heroTop.addView(heroBadge)
        hero.addView(heroTop, LinearLayout.LayoutParams(-1, -2))
        hero.addView(TextView(this).apply {
            tag = "dz-home-hero-title"
            text = "أهلاً بك في DZ AGENT"
            textSize = 24f
            setTextColor(AndroidColor.WHITE)
            gravity = android.view.Gravity.RIGHT
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            setLineSpacing(dp(2).toFloat(), 1f)
            setPadding(0, dp(13), 0, dp(5))
        })
        hero.addView(TextView(this).apply {
            tag = "dz-home-hero-subtitle"
            text = "مساعدك الذكي وأدواتك في مكان واحد."
            textSize = 13f
            setTextColor(0xFFD0DCEC.toInt())
            gravity = android.view.Gravity.RIGHT
            setLineSpacing(dp(3).toFloat(), 1f)
        })
        val heroActions = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.RIGHT or android.view.Gravity.CENTER_VERTICAL
        }
        val startButton = TextView(this).apply {
            text = "✦  ابدأ المحادثة"
            textSize = 13f
            gravity = android.view.Gravity.CENTER
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            setTextColor(0xFF101A29.toInt())
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xFFE8C47B.toInt())
                cornerRadius = dp(13).toFloat()
            }
            isClickable = true
            contentDescription = "فتح المساعد الذكي"
            setOnClickListener { navigate("/dz-agent") }
            setPadding(dp(16), 0, dp(16), 0)
        }
        heroActions.addView(startButton, LinearLayout.LayoutParams(-2, dp(44)))
        val exploreButton = TextView(this).apply {
            tag = "dz-home-hero-link"
            text = "كل الأقسام  ←"
            textSize = 11f
            gravity = android.view.Gravity.CENTER
            setTextColor(0xFFE2EAF4.toInt())
            isClickable = true
            setOnClickListener { openDrawer() }
            setPadding(dp(12), 0, dp(12), 0)
        }
        heroActions.addView(exploreButton, LinearLayout.LayoutParams(-2, dp(44)))
        val heroActionParams = LinearLayout.LayoutParams(-1, -2)
        heroActionParams.topMargin = dp(14)
        hero.addView(heroActions, heroActionParams)
        body.addView(createZelligeDivider(), LinearLayout.LayoutParams(-1, dp(24)).apply { bottomMargin = dp(7) })
        body.addView(hero, LinearLayout.LayoutParams(-1, -2))
        addHomeDashboardWidgets(body)

        data class Destination(
            val icon: String,
            val title: String,
            val subtitle: String,
            val route: String,
            val accent: Int
        )
        data class Group(val title: String, val note: String, val destinations: List<Destination>)
        val groups = listOf(
            Group("المساعد والتواصل", "ابدأ محادثتك وتواصل مع المنصة", listOf(
                Destination("✦", "DZ AGENT", "المساعد الذكي", "/dz-agent", 0xFF63D6A0.toInt()),
                Destination("◉", "DZ CHAT", "محادثات مباشرة", "/dzchat", 0xFF55BFE8.toInt()),
            )),
            Group("الإبداع والإنتاجية", "أنجز أعمالك بأدوات متخصصة", listOf(
                Destination("⚒", "DZ TOOLS", "مجموعة الأدوات", "/tools", 0xFFFFB56B.toInt()),
                Destination("⌘", "WEB BUILDER", "إنشاء المواقع", "/web-builder", 0xFFB49AFB.toInt()),
                Destination("▣", "OCR DZ", "استخراج النصوص", "/ocr-dz", 0xFFF08CC2.toInt()),
                Destination("▦", "DZ EXCEL", "الجداول الذكية", "/excel", 0xFF63D6A0.toInt()),
                Destination("⌁", "DZ GITHUB", "مشاريع ومستودعات", "/github-agent", 0xFF83B9F5.toInt()),
                Destination("✧", "DZ MEDIA", "استوديو الوسائط", "/media", 0xFFE09AF2.toInt()),
                Destination("▧", "مشاريعي", "ملفاتك ومشاريعك", "/my-projects", 0xFF70CDB5.toInt())
            )),
            Group("المشاهدة والترفيه", "محتوى مرئي وتجارب تفاعلية", listOf(
                Destination("▶", "DZ VISION", "أفلام ووثائقيات", "/dz-cinema", 0xFFFF737A.toInt()),
                Destination("▷", "DZ TUBE", "تحليل فيديوهات YouTube", "/dz-tube", 0xFFFF9B70.toInt()),
                Destination("♟", "DZ LE3BA", "ألعاب لغوية", "/le3ba", 0xFFF08AB0.toInt()),
                Destination("◇", "DZ 3D G", "ألعاب ثلاثية الأبعاد", "/dz-3d-g", 0xFFB49AFB.toInt()),
                Destination("♫", "DZ RADIO", "إذاعات مباشرة", "/radio", 0xFF70C5EF.toInt())
            )),
            Group("المعرفة والمنصة", "معلوماتك وإعدادات وتجربة المنصة", listOf(
                Destination("۞", "موسوعة المسلم", "القرآن والحديث والأذكار", "/quran", 0xFFE4C27C.toInt()),
                Destination("▥", "الإحصائيات", "ملخص الاستخدام", "/stats", 0xFF67D7AD.toInt()),
                Destination("★", "الشهادة", "شهادة DZ AGENT", "/certificate", 0xFFFFC56D.toInt()),
                Destination("≋", "المقارنة", "اختبارات الأداء", "/benchmark", 0xFF8CB9F2.toInt()),
                Destination("ⓘ", "عن DZ AGENT", "حول المنصة", "/about", 0xFFB1C0D2.toInt())
            ))
        )

        groups.forEach { group ->
            val headingRow = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                gravity = android.view.Gravity.RIGHT
                setPadding(dp(2), dp(21), dp(2), dp(8))
            }
            headingRow.addView(TextView(this).apply {
                tag = "dz-home-section-title"
                text = group.title
                textSize = 15f
                setTextColor(AndroidColor.WHITE)
                typeface = android.graphics.Typeface.DEFAULT_BOLD
                gravity = android.view.Gravity.RIGHT
            })
            headingRow.addView(TextView(this).apply {
                tag = "dz-home-section-note"
                text = group.note
                textSize = 10f
                setTextColor(0xFF8093AB.toInt())
                gravity = android.view.Gravity.RIGHT
                setPadding(0, dp(3), 0, 0)
            })
            body.addView(headingRow)

            group.destinations.chunked(2).forEach { pair ->
                val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
                pair.forEach { destination ->
                    val card = LinearLayout(this).apply {
                        tag = "dz-home-service-card"
                        orientation = LinearLayout.HORIZONTAL
                        layoutDirection = if (currentLanguage() == "ar") View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
                        gravity = android.view.Gravity.CENTER_VERTICAL
                        setPadding(dp(11), dp(10), dp(10), dp(10))
                        background = android.graphics.drawable.GradientDrawable().apply {
                            setColor(0xFF111F31.toInt())
                            cornerRadius = dp(19).toFloat()
                            setStroke(dp(1), 0xFF304966.toInt())
                        }
                        isClickable = true
                        contentDescription = destination.title + "، " + destination.subtitle
                        setOnClickListener { navigate(destination.route) }
                    }
                    val icon = FrameLayout(this).apply {
                        tag = "dz-home-service-icon-frame"
                        background = android.graphics.drawable.GradientDrawable(
                            android.graphics.drawable.GradientDrawable.Orientation.TL_BR,
                            intArrayOf(0xFF527CA8.toInt(), destination.accent, 0xFF14263D.toInt())
                        ).apply {
                            cornerRadius = dp(17).toFloat()
                            setStroke(dp(1), 0x88FFFFFF.toInt())
                        }
                        elevation = dp(7).toFloat()
                    }
                    icon.addView(TextView(this).apply {
                        tag = "dz-service-icon"
                        text = styledServiceIcon(destination.icon, destination.route)
                        typeface = getMaterialIconTypeface() ?: android.graphics.Typeface.create("sans-serif-rounded", android.graphics.Typeface.BOLD)
                        textSize = 31f
                        gravity = android.view.Gravity.CENTER
                        setTextColor(AndroidColor.WHITE)
                        setShadowLayer(dp(3).toFloat(), 0f, dp(2).toFloat(), 0x99000000.toInt())
                        typeface = android.graphics.Typeface.DEFAULT_BOLD
                    }, FrameLayout.LayoutParams(-1, -1))
                    icon.addView(View(this).apply {
                        background = android.graphics.drawable.GradientDrawable().apply {
                            shape = android.graphics.drawable.GradientDrawable.OVAL
                            setColor(0x38FFFFFF)
                        }
                        alpha = .8f
                    }, FrameLayout.LayoutParams(dp(16), dp(8), android.view.Gravity.TOP or android.view.Gravity.START).apply {
                        leftMargin = dp(7); topMargin = dp(6)
                    })
                    card.addView(icon, LinearLayout.LayoutParams(dp(62), dp(62)))
                    val labels = LinearLayout(this).apply {
                        orientation = LinearLayout.VERTICAL
                        layoutDirection = if (currentLanguage() == "ar") View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
                        gravity = android.view.Gravity.CENTER_VERTICAL
                        // In RTL the label's right edge faces the icon; add the gap on that side.
                        if (currentLanguage() == "ar") setPadding(0, 0, dp(15), 0) else setPadding(dp(15), 0, 0, 0)
                    }
                    labels.addView(TextView(this).apply {
                        tag = "dz-home-service-title"
                        text = destination.title
                        textSize = 12f
                        setTextColor(AndroidColor.WHITE)
                        typeface = android.graphics.Typeface.DEFAULT_BOLD
                        maxLines = 1
                    })
                    labels.addView(TextView(this).apply {
                        tag = "dz-home-service-subtitle"
                        text = destination.subtitle
                        textSize = 10f
                        setTextColor(0xFF9EADC0.toInt())
                        maxLines = 1
                    })
                    card.addView(labels, LinearLayout.LayoutParams(0, -2, 1f))
                    card.elevation = dp(3).toFloat()
                    val params = LinearLayout.LayoutParams(0, dp(86), 1f)
                    params.setMargins(dp(5), dp(5), dp(5), dp(5))
                    row.addView(card, params)
                }
                if (pair.size == 1) row.addView(View(this), LinearLayout.LayoutParams(0, dp(66), 1f))
                body.addView(row)
            }
        }

        body.addView(TextView(this).apply {
            tag = "dz-home-footer"
            text = "نذير حوامرية  •  DZ AGENT  •  الجزائر 🇩🇿"
            textSize = 10f
            setTextColor(0xFF71849D.toInt())
            gravity = android.view.Gravity.CENTER
            setPadding(0, dp(26), 0, dp(8))
        })
        scroll.addView(body)
        return LinearLayout(this).apply { addView(scroll, LinearLayout.LayoutParams(-1, -1)) }
    }

    private fun createZelligeDivider(): View = object : View(this) {
        private val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { style = android.graphics.Paint.Style.STROKE; strokeWidth = dp(1).toFloat() }
        override fun onDraw(canvas: android.graphics.Canvas) {
            super.onDraw(canvas)
            val accents = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())
            paint.color = accents[activeThemeIndex.coerceIn(0, 3)]; paint.alpha = 105
            val cy = height / 2f; val step = dp(44).toFloat(); var cx = dp(12).toFloat()
            while (cx < width + step) {
                val radius = dp(8).toFloat(); val path = android.graphics.Path()
                for (point in 0 until 8) {
                    val angle = Math.PI * point / 4.0 - Math.PI / 2.0
                    val r = if (point % 2 == 0) radius else radius * .48f
                    val x = cx + (kotlin.math.cos(angle) * r).toFloat(); val y = cy + (kotlin.math.sin(angle) * r).toFloat()
                    if (point == 0) path.moveTo(x, y) else path.lineTo(x, y)
                }
                path.close(); canvas.drawPath(path, paint); canvas.drawCircle(cx, cy, radius * 1.35f, paint); cx += step
            }
        }
    }.apply { tag = "dz-zellige-divider"; contentDescription = "زخرفة زليج جزائري" }

    private fun createBottomBar(): LinearLayout {
        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER
            setPadding(dp(7), dp(7), dp(7), dp(6))
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM,
                intArrayOf(0xFF111E30.toInt(), 0xFF0B1524.toInt())
            )
        }
        val items = listOf(
            Triple("home", "الرئيسية", "/"),
            Triple("smart_toy", "المساعد", "/dz-agent"),
            Triple("movie", "DZ VISION", "/dz-cinema"),
            Triple("build", "الأدوات", "/tools"),
            Triple("apps", "الأقسام", "__services__")
        )
        items.forEach { item ->
            val active = item.third != "__services__" &&
                (currentRoute == item.third || (item.third != "/" && currentRoute.startsWith(item.third + "/")))
            val cell = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                gravity = android.view.Gravity.CENTER
                isClickable = true
                setPadding(dp(2), dp(1), dp(2), dp(1))
                setOnClickListener {
                    if (item.third == "__services__") openDrawer() else navigate(item.third)
                }
            }
            val icon = TextView(this).apply {
                tag = if (active) "dz-bottom-icon-active" else "dz-bottom-icon"
                text = item.first
                typeface = getMaterialIconTypeface() ?: android.graphics.Typeface.create("sans-serif-rounded", android.graphics.Typeface.BOLD)
                textSize = 19f
                gravity = android.view.Gravity.CENTER
                setTextColor(if (active) 0xFFFFD98A.toInt() else 0xFF9EACC0.toInt())
                background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(if (active) 0xFF27466A.toInt() else AndroidColor.TRANSPARENT)
                    cornerRadius = dp(11).toFloat()
                }
            }
            cell.addView(icon, LinearLayout.LayoutParams(dp(43), dp(30)))
            cell.addView(TextView(this).apply {
                tag = if (active) "dz-bottom-label-active" else "dz-bottom-label"
                text = item.second
                textSize = 9f
                gravity = android.view.Gravity.CENTER
                setTextColor(if (active) AndroidColor.WHITE else 0xFF9EACC0.toInt())
                typeface = if (active) android.graphics.Typeface.DEFAULT_BOLD else android.graphics.Typeface.DEFAULT
                setPadding(0, dp(3), 0, 0)
            })
            bar.addView(cell, LinearLayout.LayoutParams(0, -1, 1f))
        }
        return bar
    }

    private fun createDrawer(): LinearLayout {
        val panel = LinearLayout(this).apply {
            tag = "dz-drawer-panel"
            orientation = LinearLayout.VERTICAL
            setPadding(dp(12), dp(12), dp(12), dp(12))
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM,
                intArrayOf(0xFF14243A.toInt(), 0xFF0C1727.toInt())
            ).apply {
                setCornerRadii(floatArrayOf(dp(22).toFloat(), dp(22).toFloat(), 0f, 0f, 0f, 0f, dp(22).toFloat(), dp(22).toFloat()))
            }
            elevation = dp(18).toFloat()
        }
        val drawerBrand = LinearLayout(this).apply {
            tag = "dz-drawer-brand"
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
            setPadding(dp(12), dp(14), dp(12), dp(14))
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xFF1A3553.toInt())
                cornerRadius = dp(17).toFloat()
                setStroke(dp(1), 0xFF34597E.toInt())
            }
        }
        val drawerLogo = android.widget.ImageView(this).apply {
            tag = "dz-drawer-app-logo"
            setImageResource(R.mipmap.ic_launcher)
            scaleType = android.widget.ImageView.ScaleType.CENTER_CROP
            contentDescription = "DZ AGENT"
            background = android.graphics.drawable.GradientDrawable().apply {
                shape = android.graphics.drawable.GradientDrawable.OVAL
                setColor(0xFF10243A.toInt())
                setStroke(dp(1), 0xFFD7B56D.toInt())
            }
            clipToOutline = true
            setPadding(dp(2), dp(2), dp(2), dp(2))
        }
        drawerBrand.addView(drawerLogo, LinearLayout.LayoutParams(dp(42), dp(42)))
        val brandCopy = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(11), 0, 0, 0)
            gravity = android.view.Gravity.CENTER_VERTICAL
        }
        brandCopy.addView(TextView(this).apply {
            tag = "dz-drawer-brand-title"
            text = "DZ AGENT"
            textSize = 16f
            setTextColor(AndroidColor.WHITE)
            typeface = android.graphics.Typeface.DEFAULT_BOLD
        })
        brandCopy.addView(TextView(this).apply {
            tag = "dz-drawer-brand-subtitle"
            text = "القائمة الرئيسية"
            textSize = 10f
            setTextColor(0xFFB4C3D6.toInt())
        })
        drawerBrand.addView(brandCopy)
        panel.addView(drawerBrand, LinearLayout.LayoutParams(-1, -2))

        val scroll = android.widget.ScrollView(this).apply {
            isFillViewport = false
            clipToPadding = false
            setPadding(0, dp(12), 0, dp(8))
        }
        val list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        data class DrawerItem(val icon: String, val title: String, val route: String)
        data class DrawerGroup(val title: String, val items: List<DrawerItem>)
        val groups = listOf(
            DrawerGroup("الرئيسية", listOf(
                DrawerItem("⌂", "الرئيسية", "/"),
                DrawerItem("✦", "DZ AGENT", "/dz-agent"),
                DrawerItem("▤", "DZ CHAT", "/dzchat"),
            )),
            DrawerGroup("الأدوات والإبداع", listOf(
                DrawerItem("⚙", "DZ TOOLS", "/tools"),
                DrawerItem("⌘", "WEB BUILDER", "/web-builder"),
                DrawerItem("▣", "OCR DZ", "/ocr-dz"),
                DrawerItem("▦", "DZ EXCEL", "/excel"),
                DrawerItem("⌁", "DZ GITHUB", "/github-agent"),
                DrawerItem("✧", "DZ MEDIA", "/media"),
                DrawerItem("▧", "مشاريعي", "/my-projects")
            )),
            DrawerGroup("المشاهدة والترفيه", listOf(
                DrawerItem("▶", "DZ VISION", "/dz-cinema"),
                DrawerItem("▷", "DZ TUBE", "/dz-tube"),
                DrawerItem("♟", "DZ LE3BA", "/le3ba"),
                DrawerItem("◇", "DZ 3D G", "/dz-3d-g"),
                DrawerItem("♫", "DZ RADIO", "/radio")
            )),
            DrawerGroup("المعرفة والمنصة", listOf(
                DrawerItem("۞", "موسوعة المسلم", "/quran"),
                DrawerItem("▥", "الإحصائيات", "/stats"),
                DrawerItem("★", "الشهادة", "/certificate"),
                DrawerItem("≋", "المقارنة", "/benchmark"),
                DrawerItem("ⓘ", "عن DZ AGENT", "/about")
            ))
        )
        groups.forEach { group ->
            list.addView(TextView(this).apply {
                tag = "dz-drawer-section"
                text = group.title
                textSize = 10f
                letterSpacing = 0.08f
                setTextColor(0xFF8FA6C1.toInt())
                gravity = android.view.Gravity.RIGHT
                typeface = android.graphics.Typeface.DEFAULT_BOLD
                setPadding(dp(9), dp(13), dp(9), dp(6))
            })
            group.items.forEach { item ->
                val active = currentRoute == item.route
                val row = LinearLayout(this).apply {
                    tag = if (active) "dz-drawer-row-active" else "dz-drawer-row"
                    orientation = LinearLayout.HORIZONTAL
                    gravity = android.view.Gravity.CENTER_VERTICAL
                    setPadding(dp(10), 0, dp(10), 0)
                    background = android.graphics.drawable.GradientDrawable().apply {
                        setColor(if (active) 0xFF23476B.toInt() else AndroidColor.TRANSPARENT)
                        cornerRadius = dp(12).toFloat()
                    }
                    isClickable = true
                    setOnClickListener { closeDrawer(); navigate(item.route) }
                }
                val icon = TextView(this).apply {
                    tag = if (active) "dz-drawer-icon-active" else "dz-drawer-icon"
                    text = styledServiceIcon(item.icon, item.route)
                    typeface = getMaterialIconTypeface() ?: android.graphics.Typeface.create("sans-serif-rounded", android.graphics.Typeface.BOLD)
                    fontFeatureSettings = "'liga'"
                    includeFontPadding = false
                    textSize = 17f
                    gravity = android.view.Gravity.CENTER
                    setTextColor(if (active) 0xFFFFD98A.toInt() else 0xFFB5C4D7.toInt())
                    background = android.graphics.drawable.GradientDrawable().apply {
                        setColor(if (active) 0xFF315D86.toInt() else 0xFF1A2B41.toInt())
                        cornerRadius = dp(10).toFloat()
                    }
                }
                row.addView(icon, LinearLayout.LayoutParams(dp(34), dp(34)))
                row.addView(TextView(this).apply {
                    tag = if (active) "dz-drawer-item-active" else "dz-drawer-item"
                    text = item.title
                    textSize = 12f
                    setTextColor(if (active) AndroidColor.WHITE else 0xFFD4DFEC.toInt())
                    typeface = if (active) android.graphics.Typeface.DEFAULT_BOLD else android.graphics.Typeface.DEFAULT
                    gravity = android.view.Gravity.CENTER_VERTICAL
                    setPadding(dp(12), 0, 0, 0)
                }, LinearLayout.LayoutParams(0, -1, 1f))
                list.addView(row, LinearLayout.LayoutParams(-1, dp(46)).apply {
                    bottomMargin = dp(2)
                })
            }
            val ornament = View(this).apply {
                background = android.graphics.drawable.GradientDrawable(
                    android.graphics.drawable.GradientDrawable.Orientation.LEFT_RIGHT,
                    intArrayOf(0x002D557D, 0xFF345A7A.toInt(), 0xFFD7B56D.toInt(), 0xFF345A7A.toInt(), 0x002D557D)
                )
            }
            list.addView(ornament, LinearLayout.LayoutParams(-1, dp(1)).apply {
                topMargin = dp(9); bottomMargin = dp(5); leftMargin = dp(10); rightMargin = dp(10)
            })
        }
        scroll.addView(list)
        panel.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        val drawerLinks = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER
            setPadding(0, dp(7), 0, dp(5))
        }
        notificationButton = android.widget.ImageView(this).apply {
            tag = "dz-drawer-notification-icon"
            setImageResource(R.drawable.ic_notification_bell)
            imageTintList = android.content.res.ColorStateList.valueOf(AndroidColor.WHITE)
            scaleType = android.widget.ImageView.ScaleType.CENTER_INSIDE
            contentDescription = "الإشعارات والرسائل"
            background = android.graphics.drawable.GradientDrawable().apply {
                shape = android.graphics.drawable.GradientDrawable.OVAL
                setColor(0xFF3A2029.toInt())
                setStroke(dp(1), 0xFF8D3C4A.toInt())
            }
            setPadding(dp(9), dp(9), dp(9), dp(9))
            isClickable = true
            isFocusable = true
            setOnClickListener { showInbox() }
        }
        val notificationWrap = FrameLayout(this).apply {
            tag = "dz-drawer-notification-wrap"
            clipChildren = false
            clipToPadding = false
        }
        notificationWrap.addView(notificationButton, FrameLayout.LayoutParams(dp(40), dp(40), android.view.Gravity.CENTER))
        notificationBadge = TextView(this).apply {
            tag = "dz-drawer-notification-badge"
            textSize = 9f
            includeFontPadding = false
            gravity = android.view.Gravity.CENTER
            typeface = android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD)
            setTextColor(AndroidColor.WHITE)
            background = android.graphics.drawable.GradientDrawable().apply {
                shape = android.graphics.drawable.GradientDrawable.OVAL
                setColor(0xFFE53945.toInt())
                setStroke(dp(1), 0xFFFFD5D8.toInt())
            }
            elevation = dp(4).toFloat()
            visibility = View.GONE
        }
        notificationWrap.addView(notificationBadge, FrameLayout.LayoutParams(dp(16), dp(16), android.view.Gravity.TOP or android.view.Gravity.END).apply {
            topMargin = 0; marginEnd = dp(1)
        })
        val fbLink = android.widget.ImageView(this).apply {
            tag = "dz-drawer-facebook-brand-icon"
            setImageResource(R.drawable.ic_facebook_brand)
            imageTintList = android.content.res.ColorStateList.valueOf(AndroidColor.WHITE)
            scaleType = android.widget.ImageView.ScaleType.CENTER_INSIDE
            contentDescription = "صفحة المطور على Facebook"
            background = android.graphics.drawable.GradientDrawable().apply {
                shape = android.graphics.drawable.GradientDrawable.OVAL
                setColor(0xFF1877F2.toInt())
                setStroke(dp(1), 0xFF5B9DF5.toInt())
            }
            setPadding(dp(11), dp(9), dp(11), dp(9))
            isClickable = true
            isFocusable = true
            setOnClickListener { openFacebookPage() }
        }
        val certLink = createShellAction("★", "شهادة DZ AGENT") { navigate("/certificate"); closeDrawer() }
        drawerLinks.addView(notificationWrap, LinearLayout.LayoutParams(dp(46), dp(40)).apply { marginEnd = dp(8) })
        refreshNotificationBadge()
        drawerLinks.addView(fbLink, LinearLayout.LayoutParams(dp(40), dp(40)).apply { marginEnd = dp(8) })
        drawerLinks.addView(certLink, LinearLayout.LayoutParams(dp(46), dp(40)))
        panel.addView(drawerLinks, LinearLayout.LayoutParams(-1, -2))
        panel.addView(TextView(this).apply {
            tag = "dz-drawer-footer"
            text = "DZ AGENT  •  صُنع في الجزائر 🇩🇿"
            textSize = 10f
            gravity = android.view.Gravity.CENTER
            setTextColor(0xFF8294AA.toInt())
            setPadding(0, dp(5), 0, dp(2))
        }, LinearLayout.LayoutParams(-1, -2))
        return panel
    }

    private fun createShellAction(glyph: String, description: String, action: () -> Unit): TextView {
        return TextView(this).apply {
            text = shellMaterialIcon(glyph) ?: glyph
            tag = "dz-shell-action"
            typeface = getMaterialIconTypeface() ?: android.graphics.Typeface.create("sans-serif-rounded", android.graphics.Typeface.BOLD)
            fontFeatureSettings = "'liga'"
            includeFontPadding = false
            textSize = 20f
            gravity = android.view.Gravity.CENTER
            setTextColor(0xFFE8C47B.toInt())
            contentDescription = description
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xFF1A2B41.toInt())
                cornerRadius = dp(13).toFloat()
                setStroke(dp(1), 0xFF2A405A.toInt())
            }
            isClickable = true
            setOnClickListener { action() }
        }
    }

    private fun refreshHeaderActions() {
        val isAgent = currentRoute == "/dz-agent"
        val isHome = currentRoute == "/"
        homeFacebookButton.visibility = View.GONE
        homeCertificateButton.visibility = View.GONE
        homeChatButton.visibility = if (isHome) View.VISIBLE else View.GONE
        agentHistoryButton.visibility = if (isAgent) View.VISIBLE else View.GONE
        agentNewChatButton.visibility = if (isAgent) View.VISIBLE else View.GONE
        homeButton.visibility = if (isAgent) View.GONE else View.VISIBLE
    }

    private fun refreshBottomBar() {
        shell.removeView(bottomBar)
        bottomBar = createBottomBar()
        shell.addView(bottomBar, LinearLayout.LayoutParams(-1, dp(64)))
        if (::drawer.isInitialized && ::root.isInitialized) refreshDrawer()
        applyTheme(activeThemeIndex)
        localizeNativeUi()
    }

    private fun refreshDrawer() {
        val wasVisible = ::drawer.isInitialized && drawer.visibility == View.VISIBLE
        if (::drawer.isInitialized) root.removeView(drawer)
        drawer = createDrawer()
        val drawerParams = FrameLayout.LayoutParams(dp(304), -1, android.view.Gravity.START)
        drawerParams.marginEnd = dp(40)
        root.addView(drawer, drawerParams)
        drawer.visibility = if (wasVisible) View.VISIBLE else View.GONE
        applyTheme(activeThemeIndex)
        localizeNativeUi()
    }

    private fun syncNativeRoute(uri: Uri) {
        if (uri.host != "dzagent.app") return
        val path = when (uri.path ?: "/") {
            "/dztube" -> "/dz-tube"
            "/aiquran" -> "/quran"
            "/dz-radio" -> "/radio"
            "/dz-media" -> "/media"
            "/about-dz-agent" -> "/about"
            else -> uri.path ?: "/"
        }
        val knownRoutes = setOf(
            "/", "/dz-agent", "/dzchat", "/chat", "/tools", "/dz-cinema", "/quran",
            "/dz-tube", "/stats", "/web-builder", "/ocr-dz", "/le3ba", "/dz-3d-g",
            "/certificate", "/github-agent", "/excel", "/radio", "/my-projects",
            "/media", "/benchmark", "/about"
        )
        if (path !in knownRoutes) return
        if (path == "/") {
            webView.visibility = View.GONE
            homePanel.visibility = View.VISIBLE
            offlinePanel.visibility = View.GONE
        } else {
            homePanel.visibility = View.GONE
            webView.visibility = View.VISIBLE
        }
        if (path == currentRoute) return
        currentRoute = path
        refreshBottomBar()
        refreshHeaderActions()
    }

    private fun navigate(path: String) {
        currentRoute = path
        refreshBottomBar()
        refreshHeaderActions()
        if(path == "/") {
            webView.visibility = View.GONE
            homePanel.visibility = View.VISIBLE
            offlinePanel.visibility = View.GONE
        } else {
            homePanel.visibility = View.GONE
            webView.visibility = View.VISIBLE
            if(isOnline()) webView.loadUrl("https://dzagent.app" + path + "?dzapp=android") else showOffline()
        }
    }

    private fun openDrawer() {
        drawerScrim.visibility = View.VISIBLE
        drawer.visibility = View.VISIBLE
        drawerScrim.bringToFront()
        drawer.bringToFront()
    }

    private fun closeDrawer() {
        drawer.visibility = View.GONE
        drawerScrim.visibility = View.GONE
    }

    private fun loadHome() {
        if (currentRoute == "/") {
            webView.visibility = View.GONE
            homePanel.visibility = View.VISIBLE
        } else if (isOnline()) webView.loadUrl("https://dzagent.app" + currentRoute + "?dzapp=android") else showOffline()
    }


    private fun applyAndroidWebStyle() {
        val js = """
          (function(){
            var s=document.getElementById('dz-android-shell-style');
            if(!s){s=document.createElement('style');s.id='dz-android-shell-style';}
            s.textContent="html,body{font-family:'Noto Naskh Arabic','Noto Sans Arabic',serif!important} .qnav-app-bar,.qnav-app-drawer,.qnav-fab,.qnav-drawer,.qnav-backdrop{display:none!important} nav[aria-label*='bottom' i],nav[aria-label*='mobile' i],[role='navigation'][class*='bottom' i],[class*='bottom-nav' i],[class*='bottom-navigation' i],[class*='mobile-tab-bar' i],[class*='mobile-bottom' i],[id*='bottom-nav' i],[data-mobile-bottom-nav],[class*='quick-nav' i],[id*='quick-nav' i],[class*='bottom-bar' i],[class*='tab-bar' i]{display:none!important}";
            document.head.appendChild(s);
            function clean(){document.querySelectorAll('nav,[role=navigation],footer,[class*=bottom],[id*=bottom],[class*=dock],[class*=tab-bar],[class*=quick-nav]').forEach(function(e){if(e.closest('video,iframe,.ytp-chrome-bottom,[class*=player-control]'))return;var r=e.getBoundingClientRect(),q=getComputedStyle(e),h=((typeof e.className==='string'?e.className:'')+' '+e.id+' '+(e.getAttribute('aria-label')||'')).toLowerCase();var fixed=(q.position==='fixed'||q.position==='sticky')&&r.height>=28&&r.height<=150&&r.width>=innerWidth*.62&&r.bottom>=innerHeight-10;var semantic=(e.tagName==='NAV'||e.getAttribute('role')==='navigation'||/bottom-nav|bottom-navigation|mobile-nav|quick-nav|tab-bar|bottom-bar|app-dock/.test(h));var links=e.querySelectorAll('a,button,[role=button]').length;if(fixed&&(semantic||links>=3))e.style.setProperty('display','none','important')})}
            clean(); if(!window.__dzDockObserver){window.__dzDockObserver=new MutationObserver(clean);window.__dzDockObserver.observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']})}
          })();
        """.trimIndent()
        webView.evaluateJavascript(js, null)
    }

    private fun inboxButtonLabel(): String {
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val unreadCount = listOf("welcome", "update").count { id ->
            !prefs.getBoolean("inbox-${id}-read", false)
        }
        return "notifications"
    }

    private fun refreshNotificationBadge() {
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val unreadCount = listOf("welcome", "update").count { id ->
            !prefs.getBoolean("inbox-${id}-read", false)
        }
        notificationBadge?.apply {
            text = if (unreadCount > 9) "9+" else unreadCount.toString()
            visibility = if (unreadCount > 0) View.VISIBLE else View.GONE
            contentDescription = if (unreadCount > 0) "$unreadCount إشعارات غير مقروءة" else "لا توجد إشعارات غير مقروءة"
        }
    }

    private fun showInbox() {
        val messages = listOf(
            Triple("welcome", tr("مرحباً بك في DZ AGENT"), tr("استكشف المساعد الذكي وأقسام المنصة من القائمة الرئيسية.")),
            Triple("update", tr("رسالة من فريق التطوير"), tr("يتم تطوير تجربة Android تدريجياً مع الحفاظ على وظائف الموقع. ستظهر هنا إعلانات المنصة التي تُضاف إلى التطبيق."))
        )
        val prefs = getSharedPreferences("dz-agent-app", Context.MODE_PRIVATE)
        val light = activeThemeIndex == 3
        val surface = intArrayOf(0xFF101E33.toInt(), 0xFF10352D.toInt(), 0xFF2B1D40.toInt(), 0xFFFFFFFF.toInt())[activeThemeIndex]
        val foreground = if (light) 0xFF252B34.toInt() else AndroidColor.WHITE
        val muted = if (light) 0xFF6D6A63.toInt() else 0xFFB9C9DC.toInt()
        val accent = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())[activeThemeIndex]
        val list = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14), dp(8), dp(14), dp(8))
            setBackgroundColor(surface)
        }
        lateinit var inboxDialog: android.app.AlertDialog
        messages.forEach { (id, title, body) ->
            val read = prefs.getBoolean("inbox-${id}-read", false)
            val card = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                setPadding(dp(14), dp(12), dp(14), dp(12))
                background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(if (read) surface else ((accent and 0x00FFFFFF) or 0x1A000000))
                    cornerRadius = dp(15).toFloat()
                    setStroke(dp(1), if (read) 0x334F647D else accent)
                }
                isClickable = true
                isFocusable = true
                setOnClickListener {
                    prefs.edit().putBoolean("inbox-${id}-read", true).apply()
                    refreshNotificationBadge()
                    if (::headerNotificationButton.isInitialized) headerNotificationButton.text = inboxButtonLabel()
                    inboxDialog.dismiss()
                    val detail = android.app.AlertDialog.Builder(this@ComposeActivity)
                        .setTitle(title).setMessage(body)
                        .setPositiveButton(tr("حسناً"), null).create()
                    detail.setOnShowListener { styleDialog(detail) }
                    detail.show()
                    styleDialog(detail)
                }
            }
            card.addView(TextView(this).apply {
                text = (if (read) "✓  " else "●  ") + title
                textSize = 15f
                setTextColor(foreground)
                typeface = getArabicTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.BOLD) } ?: android.graphics.Typeface.DEFAULT_BOLD
                gravity = android.view.Gravity.RIGHT
            })
            card.addView(TextView(this).apply {
                text = body
                textSize = 12f
                setTextColor(muted)
                typeface = getArabicTypeface() ?: android.graphics.Typeface.DEFAULT
                gravity = android.view.Gravity.RIGHT
                setPadding(0, dp(6), 0, 0)
                maxLines = 3
            })
            list.addView(card, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(9) })
        }
        inboxDialog = android.app.AlertDialog.Builder(this)
            .setTitle(tr("صندوق الوارد")).setView(list)
            .setNegativeButton(tr("إغلاق"), null).create()
        inboxDialog.setOnShowListener { styleDialog(inboxDialog) }
        inboxDialog.show()
        styleDialog(inboxDialog)
    }

    private fun showSettings() {
        val light = activeThemeIndex == 3
        val surface = intArrayOf(0xFF101E33.toInt(), 0xFF10352D.toInt(), 0xFF2B1D40.toInt(), 0xFFFFFFFF.toInt())[activeThemeIndex]
        val foreground = if (light) 0xFF252B34.toInt() else AndroidColor.WHITE
        val muted = if (light) 0xFF6D6A63.toInt() else 0xFFB9C9DC.toInt()
        val accent = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())[activeThemeIndex]
        val scroll = android.widget.ScrollView(this).apply { isFillViewport = true; setBackgroundColor(surface) }
        val list = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14), dp(8), dp(14), dp(8))
            setBackgroundColor(surface)
        }
        val entries = listOf(
            Triple("🎨", tr("الثيمات والألوان"), "اختر ألوان التطبيق بالكامل") to { showThemePicker() },
            Triple("🌐", tr("لغة التطبيق"), "العربية والفرنسية والإنجليزية") to { showLanguagePicker() },
            Triple("☀️", tr("سطوع الشاشة"), "ضبط سطوع العرض داخل التطبيق") to { showBrightnessControl() },
            Triple("schedule", tr("نمط الساعة"), "ساعة رقمية أنيقة") to { showClockStylePicker() },
            Triple("font_download", tr("الخط العربي الافتراضي"), "Cairo وTajawal وAmiri وNaskh") to { showArabicFontPicker() },
            Triple("font_download", tr("الخط اللاتيني الافتراضي"), "Figtree وInter وRubik وMontserrat") to { showLatinFontPicker() },
            Triple("edit_calendar", tr("خط اليوم"), "خط فني مستوحى من الثلث مع خيارات إضافية") to { showDayFontPicker() },
            Triple("timer", tr("خط الساعة"), "خط رقمي Orbitron مع أنماط توقيت إضافية") to { showClockFontPicker() },
            Triple("palette", tr("أيقونات الواجهة"), "أيقونات Material أو زخارف الزليج أو رموز ملونة") to { showServiceIconPicker() },
            Triple("apps", tr("أيقونة التطبيق"), "تغيير أيقونة المشغّل مستقلاً عن الثيم") to { showAppIconPicker() },
            Triple("🔊", tr("صوت الوسائط"), "التحكم في صوت الفيديو والصوت") to { showMediaSoundControl() },
            Triple("🧹", tr("مسح ذاكرة WebView"), "مسح الملفات المؤقتة فقط") to {
                val confirm = android.app.AlertDialog.Builder(this)
                    .setMessage(tr("مسح الملفات المؤقتة فقط؟ لن تُحذف ملفاتك أو حساباتك."))
                    .setPositiveButton(tr("مسح")) { _, _ ->
                        webView.clearCache(true)
                        Toast.makeText(this, tr("تم مسح الكاش"), Toast.LENGTH_SHORT).show()
                    }.setNegativeButton(tr("إلغاء"), null).create()
                confirm.setOnShowListener { styleDialog(confirm) }
                confirm.show()
                styleDialog(confirm)
            },
            Triple("⬇️", tr("التنزيلات"), "إدارة الملفات التي حمّلتها") to { showDownloads() },
            Triple("ℹ️", tr("حول DZ AGENT"), "معلومات التطبيق والمطوّر") to { showAboutDeveloper() }
        )
        lateinit var settingsDialog: android.app.AlertDialog
        entries.forEach { (entry, action) ->
            val row = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = android.view.Gravity.CENTER_VERTICAL
                setPadding(dp(12), dp(11), dp(12), dp(11))
                background = android.graphics.drawable.GradientDrawable().apply {
                    setColor((accent and 0x00FFFFFF) or 0x12000000)
                    cornerRadius = dp(14).toFloat()
                    setStroke(dp(1), (accent and 0x00FFFFFF) or 0x44000000)
                }
                isClickable = true
                isFocusable = true
                setOnClickListener { settingsDialog.dismiss(); action() }
            }
            row.addView(TextView(this).apply {
                text = entry.first; tag = "dz-settings-icon"; textSize = 22f; gravity = android.view.Gravity.CENTER; setTextColor(accent)
                typeface = getMaterialIconTypeface() ?: android.graphics.Typeface.create("sans-serif-rounded", android.graphics.Typeface.BOLD)
            }, LinearLayout.LayoutParams(dp(42), dp(46)))
            val copy = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; gravity = android.view.Gravity.CENTER_VERTICAL; setPadding(dp(10), 0, 0, 0) }
            copy.addView(TextView(this).apply {
                text = entry.second; textSize = 14f; setTextColor(foreground)
                typeface = getArabicTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.BOLD) } ?: android.graphics.Typeface.DEFAULT_BOLD
                gravity = android.view.Gravity.RIGHT
            })
            copy.addView(TextView(this).apply {
                text = entry.third; textSize = 11f; setTextColor(muted)
                typeface = getArabicTypeface() ?: android.graphics.Typeface.DEFAULT
                gravity = android.view.Gravity.RIGHT; setPadding(0, dp(3), 0, 0)
            })
            row.addView(copy, LinearLayout.LayoutParams(0, -2, 1f))
            row.addView(TextView(this).apply { text = "‹"; textSize = 24f; setTextColor(accent); gravity = android.view.Gravity.CENTER }, LinearLayout.LayoutParams(dp(26), -1))
            list.addView(row, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(8) })
        }
        scroll.addView(list)
        settingsDialog = android.app.AlertDialog.Builder(this)
            .setTitle(tr("إعدادات DZ AGENT")).setView(scroll)
            .setNegativeButton(tr("إغلاق"), null).create()
        settingsDialog.setOnShowListener { styleDialog(settingsDialog) }
        settingsDialog.show()
        styleDialog(settingsDialog)
    }

    private fun showThemePicker() {
        val names=arrayOf("أزرق ليلي وذهبي","زمردي","بنفسجي ملكي","فاتح").map { tr(it) }.toTypedArray()
        val selected=getSharedPreferences("dz-agent-app",0).getInt("theme",0)
        val dialog = android.app.AlertDialog.Builder(this).setTitle(tr("اختر الثيم"))
            .setSingleChoiceItems(names,selected){d,i->
                getSharedPreferences("dz-agent-app",0).edit().putInt("theme",i).apply()
                applyTheme(i)
                d.dismiss()
            }.setNegativeButton(tr("إلغاء"),null).create()
        dialog.show()
        styleDialog(dialog)
    }

    private fun applySavedTheme() {
        val index = getSharedPreferences("dz-agent-app", 0).getInt("theme", 0)
        applyTheme(index)
    }

    private fun applyTheme(index: Int) {
        activeThemeIndex = index.coerceIn(0, 3)
        val backgrounds = intArrayOf(0xFF091321.toInt(), 0xFF071B18.toInt(), 0xFF160F25.toInt(), 0xFFF4F1EA.toInt())
        val surfaces = intArrayOf(0xFF101E33.toInt(), 0xFF10352D.toInt(), 0xFF2B1D40.toInt(), 0xFFFFFFFF.toInt())
        val accents = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())
        val i = index.coerceIn(0, backgrounds.lastIndex)
        val base = backgrounds[i]
        // The root paints the edge-to-edge status area using the active theme.
        window.statusBarColor = base
        window.navigationBarColor = base
        val edgeFlags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
        window.decorView.systemUiVisibility = edgeFlags or (if (i == 3) (View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR) else 0)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.isStatusBarContrastEnforced = false
            window.isNavigationBarContrastEnforced = false
        }
        root.setBackgroundColor(base)
        shell.setBackgroundColor(base)
        webView.setBackgroundColor(base)
        loadingOverlay.background = android.graphics.drawable.GradientDrawable().apply {
            setColor(when (i) { 1 -> 0xF010352D.toInt(); 2 -> 0xF02B1D40.toInt(); 3 -> 0xF0FFFFFF.toInt(); else -> 0xF0101E33.toInt() })
            cornerRadius = dp(22).toFloat()
            setStroke(dp(1), accents[i])
        }
        homePanel.setBackgroundColor(base)
        nativeHeader?.background = android.graphics.drawable.GradientDrawable(
            android.graphics.drawable.GradientDrawable.Orientation.LEFT_RIGHT,
            intArrayOf(surfaces[i], base)
        )
        bottomBar.background = android.graphics.drawable.GradientDrawable(
            android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM,
            intArrayOf(surfaces[i], base)
        )
        applyNativeThemeTree(root, base, surfaces[i], accents[i], i == 3)
        applyShellChromeTheme(i)
        applyHomePanelTheme(i)
        applyDrawerTheme(i)
        applyBottomBarTheme(i)
        fabMainButton?.background = android.graphics.drawable.GradientDrawable().apply {
            setColor(surfaces[i]); cornerRadius = dp(29).toFloat(); setStroke(dp(1), accents[i])
        }
        fabMainButton?.imageTintList = android.content.res.ColorStateList.valueOf(accents[i])
        (refreshFab?.tag as? List<*>)?.filterIsInstance<android.widget.ImageView>()?.forEach { item ->
            item.imageTintList = android.content.res.ColorStateList.valueOf(if (i == 3) 0xFF342A1E.toInt() else accents[i])
            item.background = android.graphics.drawable.GradientDrawable().apply {
                setColor(surfaces[i]); cornerRadius = dp(24).toFloat(); setStroke(dp(1), accents[i])
            }
        }
        if (ViewCompat.isAttachedToWindow(root)) {
            androidx.core.view.WindowInsetsControllerCompat(window, root).apply {
                isAppearanceLightStatusBars = (i == 3)
                isAppearanceLightNavigationBars = (i == 3)
            }
        }
    }


    private fun createNavigationFab(): FrameLayout {
        val container = FrameLayout(this).apply { clipChildren = false; clipToPadding = false }
        val column = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.CENTER
        }
        val fabTint = if (activeThemeIndex == 3) 0xFF342A1E.toInt() else 0xFFD7B56D.toInt()
        fun iconButton(drawable: Int, label: String, size: Int, action: () -> Unit) =
            android.widget.ImageView(this).apply {
                setImageResource(drawable)
                imageTintList = android.content.res.ColorStateList.valueOf(fabTint)
                contentDescription = label
                scaleType = android.widget.ImageView.ScaleType.CENTER_INSIDE
                setPadding(dp(12), dp(12), dp(12), dp(12))
                elevation = dp(7).toFloat()
                visibility = View.GONE
                alpha = 0f
                scaleX = .72f
                scaleY = .72f
                background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(0xFF101E33.toInt())
                    cornerRadius = dp(24).toFloat()
                    setStroke(dp(1), 0xFFD7B56D.toInt())
                }
                isClickable = true
                isFocusable = true
                setOnClickListener { collapseNavigationFab(); action() }
            }
        val next = iconButton(R.drawable.ic_fab_forward, "الصفحة التالية", 46) {
            if (webView.canGoForward()) webView.goForward()
        }
        val back = iconButton(R.drawable.ic_fab_back, "الصفحة السابقة", 46) {
            if (webView.canGoBack()) webView.goBack() else if (currentRoute != "/") navigate("/")
        }
        val reload = iconButton(R.drawable.ic_fab_refresh, "تحديث الصفحة", 46) {
            if (currentRoute != "/") webView.reload() else loadHome()
        }
        listOf(next, back, reload).forEach {
            column.addView(it, LinearLayout.LayoutParams(dp(46), dp(46)).apply { bottomMargin = dp(8) })
        }
        val main = android.widget.ImageView(this).apply {
            setImageResource(R.drawable.ic_fab_explore)
            imageTintList = android.content.res.ColorStateList.valueOf(fabTint)
            contentDescription = "قائمة التصفح"
            scaleType = android.widget.ImageView.ScaleType.CENTER_INSIDE
            setPadding(dp(16), dp(16), dp(16), dp(16))
            elevation = dp(10).toFloat()
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xFF101E33.toInt())
                cornerRadius = dp(29).toFloat()
                setStroke(dp(1), 0xFFD7B56D.toInt())
            }
            isClickable = true
            isFocusable = true
            setOnClickListener { if (fabExpanded) collapseNavigationFab() else expandNavigationFab() }
        }
        fabMainButton = main
        column.addView(main, LinearLayout.LayoutParams(dp(58), dp(58)))
        container.addView(column, FrameLayout.LayoutParams(dp(58), -2, android.view.Gravity.BOTTOM or android.view.Gravity.END))
        container.tag = listOf(next, back, reload)
        var sx = 0f; var sy = 0f; var ox = 0f; var oy = 0f; var dragged = false
        main.setOnTouchListener { view, event ->
            when (event.actionMasked) {
                MotionEvent.ACTION_DOWN -> { sx = event.rawX; sy = event.rawY; ox = container.x; oy = container.y; dragged = false; true }
                MotionEvent.ACTION_MOVE -> {
                    val dx = event.rawX - sx; val dy = event.rawY - sy
                    if (kotlin.math.abs(dx) > dp(7) || kotlin.math.abs(dy) > dp(7)) dragged = true
                    if (dragged) {
                        container.x = (ox + dx).coerceIn(0f, (root.width - container.width).coerceAtLeast(0).toFloat())
                        container.y = (oy + dy).coerceIn(0f, (root.height - container.height).coerceAtLeast(0).toFloat())
                    }
                    true
                }
                MotionEvent.ACTION_UP -> { if (!dragged) view.performClick(); true }
                MotionEvent.ACTION_CANCEL -> true
                else -> true
            }
        }
        return container
    }

    private fun expandNavigationFab() {
        val container=refreshFab ?: return
        fabExpanded=true
        container.layoutParams=container.layoutParams.apply { height=dp(58+3*54) }
        (container.tag as? List<*>)?.filterIsInstance<View>()?.forEachIndexed { index, item ->
            item.visibility=View.VISIBLE; item.translationY=dp(18).toFloat()
            item.animate().alpha(1f).scaleX(1f).scaleY(1f).translationY(0f).setStartDelay(index*35L).setDuration(210L).setInterpolator(android.view.animation.OvershootInterpolator(1.05f)).start()
        }
        fabMainButton?.animate()?.rotation(45f)?.setDuration(220L)?.start()
    }

    private fun collapseNavigationFab() {
        val container=refreshFab ?: return
        fabExpanded=false
        (container.tag as? List<*>)?.filterIsInstance<View>()?.forEachIndexed { index, item ->
            item.animate().alpha(0f).scaleX(.72f).scaleY(.72f).translationY(dp(18).toFloat()).setStartDelay(index*20L).setDuration(140L).withEndAction { item.visibility=View.GONE }.start()
        }
        fabMainButton?.animate()?.rotation(0f)?.setDuration(180L)?.start()
        container.postDelayed({ if (!fabExpanded) container.layoutParams=container.layoutParams.apply { height=dp(58) } },180L)
    }

    private fun fullyVocalizedWeekday(): String {
        val days = arrayOf("الأَحَد", "الإِثْنَيْن", "الثُّلَاثَاء", "الأَرْبِعَاء", "الخَمِيس", "الجُمُعَة", "السَّبْت")
        val day = java.util.Calendar.getInstance().get(java.util.Calendar.DAY_OF_WEEK)
        return days[(day - java.util.Calendar.SUNDAY).coerceIn(0, 6)]
    }


    private fun addHomeDashboardWidgets(body: LinearLayout) {
        val surfaces = intArrayOf(0xB8203550.toInt(), 0xB819493D.toInt(), 0xB83B2A55.toInt(), 0xCCFFFFFF.toInt())
        val accents = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())
        val foregrounds = intArrayOf(0xFFF1F5FA.toInt(), 0xFFEAF8F3.toInt(), 0xFFF3ECFF.toInt(), 0xFF252B34.toInt())
        val i = activeThemeIndex.coerceIn(0, 3)
        val surface = surfaces[i]
        val accent = accents[i]
        val foreground = foregrounds[i]
        val arabic = getArabicTypeface() ?: android.graphics.Typeface.create("serif", android.graphics.Typeface.NORMAL)
        fun glass(color: Int, radius: Int): android.graphics.drawable.Drawable =
            android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.TL_BR,
                intArrayOf(color, (color and 0x00FFFFFF) or 0x99000000.toInt())).apply {
                cornerRadius = dp(radius).toFloat()
                setStroke(dp(1), (accent and 0x00FFFFFF) or 0x55000000)
            }
        val dashboard = LinearLayout(this).apply {
            tag = "dz-home-dashboard"
            orientation = LinearLayout.VERTICAL
            setPadding(dp(15), dp(16), dp(15), dp(15))
            background = glass(surface, 26)
            elevation = dp(3).toFloat()
        }
        val clockPanel = LinearLayout(this).apply {
            tag = "dz-home-clock-panel"
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.CENTER
            setPadding(dp(16), dp(15), dp(16), dp(15))
            background = glass((surface and 0x00FFFFFF) or 0xC8000000.toInt(), 22)
            elevation = dp(3).toFloat()
        }
        clockPanel.addView(TextView(this).apply {
            tag = "dz-home-clock-secondary"
            text = "الوقت المحلي  •  توقيت الجزائر"
            textSize = 12f
            gravity = android.view.Gravity.CENTER
            setTextColor(foreground)
            alpha = .78f
            typeface = android.graphics.Typeface.create(arabic, android.graphics.Typeface.BOLD)
            letterSpacing = .035f
        }, LinearLayout.LayoutParams(-1, -2))
        val clockDigits = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER
            layoutDirection = View.LAYOUT_DIRECTION_LTR
        }
        clockLabel = TextView(this).apply {
            text = "00:00"
            tag = "clock-script-primary"
            textSize = 43f
            gravity = android.view.Gravity.CENTER
            setTextColor(accent)
            typeface = getLatinTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.BOLD) }
                ?: android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD)
            letterSpacing = -.025f
            includeFontPadding = false
        }
        clockDigits.addView(clockLabel, LinearLayout.LayoutParams(-2, dp(58)))
        clockSecondsLabel = TextView(this).apply {
            text = "00"
            tag = "clock-script-secondary"
            textSize = 17f
            gravity = android.view.Gravity.BOTTOM
            setTextColor(foreground)
            alpha = .8f
            typeface = getLatinTypeface() ?: android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.NORMAL)
            includeFontPadding = false
            setPadding(dp(5), 0, 0, dp(8))
        }
        clockDigits.addView(clockSecondsLabel, LinearLayout.LayoutParams(-2, dp(48)))
        clockPanel.addView(clockDigits, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(3) })
        clockPanel.addView(TextView(this).apply {
            tag = "dz-home-clock-secondary"
            text = "DZ  •  GMT+1"
            textSize = 10f
            gravity = android.view.Gravity.CENTER
            setTextColor(foreground)
            alpha = .62f
            letterSpacing = .18f
            typeface = getLatinTypeface() ?: android.graphics.Typeface.DEFAULT
        }, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(2) })
        dashboard.addView(clockPanel, LinearLayout.LayoutParams(-1, -2))

        val todayRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER
            layoutDirection = if (currentLanguage() == "ar") View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
            setPadding(dp(12), dp(5), dp(12), dp(5))
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.LEFT_RIGHT,
                intArrayOf((accent and 0x00FFFFFF) or 0x1E000000, (accent and 0x00FFFFFF) or 0x0D000000)
            ).apply {
                cornerRadius = dp(18).toFloat()
                setStroke(dp(1), (accent and 0x00FFFFFF) or 0x55000000)
            }
        }
        todayRow.tag = "dz-home-today-row"
        todayRow.addView(TextView(this).apply {
            tag = "dz-home-today-badge"
            text = "اليوم"
            textSize = 13f
            gravity = android.view.Gravity.CENTER
            setTextColor(if (i == 3) foreground else 0xFF101A29.toInt())
            typeface = android.graphics.Typeface.create(arabic, android.graphics.Typeface.BOLD)
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(accent)
                cornerRadius = dp(12).toFloat()
            }
            setPadding(dp(11), dp(5), dp(11), dp(5))
        }, LinearLayout.LayoutParams(-2, -2).apply { if (currentLanguage() == "ar") leftMargin = dp(11) else rightMargin = dp(11) })
        todayRow.addView(TextView(this).apply {
            text = fullyVocalizedWeekday()
            textSize = 32f
            gravity = android.view.Gravity.CENTER_VERTICAL
            tag = "day-script"
            androidx.core.widget.TextViewCompat.setAutoSizeTextTypeUniformWithConfiguration(this, dp(20), dp(34), dp(1), android.util.TypedValue.COMPLEX_UNIT_PX)
            maxLines = 1
            includeFontPadding = false
            setTextColor(accent)
            typeface = getDayScriptTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.NORMAL) }
                ?: android.graphics.Typeface.create("cursive", android.graphics.Typeface.NORMAL)
            includeFontPadding = false
            letterSpacing = .005f
            setShadowLayer(dp(1).toFloat(), 0f, dp(1).toFloat(), 0x33000000)
        }, LinearLayout.LayoutParams(0, dp(56), 1f))
        dashboard.addView(todayRow, LinearLayout.LayoutParams(-1, dp(64)))
        dateLabel = TextView(this).apply {
            text = java.text.SimpleDateFormat("dd MMMM yyyy", java.util.Locale(currentLanguage())).format(java.util.Date())
            textSize = 15f
            gravity = android.view.Gravity.CENTER
            setTextColor(foreground)
            alpha = .88f
            tag = "naskh-date"
            typeface = getNaskhTypeface() ?: arabic
            includeFontPadding = false
        }
        dashboard.addView(dateLabel, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(4); bottomMargin = dp(9) })
        val cityAction = TextView(this).apply {
            tag = "dz-home-city-action"
            text = "📍  ${selectedCity().first}     تغيير الموقع  ⌄"
            textSize = 13f
            gravity = android.view.Gravity.CENTER
            setTextColor(if (i == 3) foreground else 0xFF101A29.toInt())
            typeface = android.graphics.Typeface.create(arabic, android.graphics.Typeface.BOLD)
            background = android.graphics.drawable.GradientDrawable().apply { setColor(accent); cornerRadius = dp(16).toFloat() }
            setPadding(dp(15), dp(11), dp(15), dp(11))
            isClickable = true
            isFocusable = true
            setOnClickListener { showCityPicker() }
        }
        cityLocationButton = cityAction
        dashboard.addView(cityAction, LinearLayout.LayoutParams(-1, dp(46)).apply {
            topMargin = dp(8); bottomMargin = dp(11)
        })

        fun createMetricCard(): LinearLayout = LinearLayout(this).apply {
            tag = "dz-home-metric-card"
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.CENTER
            layoutDirection = if (currentLanguage() == "ar") View.LAYOUT_DIRECTION_RTL else View.LAYOUT_DIRECTION_LTR
            setPadding(dp(12), dp(13), dp(12), dp(13))
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TL_BR,
                intArrayOf((surface and 0x00FFFFFF) or 0xE0000000.toInt(), (surface and 0x00FFFFFF) or 0xA8000000.toInt())
            ).apply {
                cornerRadius = dp(21).toFloat()
                setStroke(dp(1), (accent and 0x00FFFFFF) or 0x77000000)
            }
            elevation = dp(4).toFloat()
        }
        val metricRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER
        }
        val weatherCard = createMetricCard()
        val weatherHeader = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER
        }
        weatherHeader.addView(TextView(this).apply {
            tag = "dz-home-metric-icon"
            text = "wb_sunny"
            textSize = 21f
            setTextColor(accent)
        })
        weatherHeader.addView(TextView(this).apply {
            tag = "dz-home-metric-title"
            text = "الطقس الآن"
            textSize = 13f
            setTextColor(foreground)
            typeface = android.graphics.Typeface.create(arabic, android.graphics.Typeface.BOLD)
            setPadding(dp(6), 0, dp(6), 0)
        })
        weatherCard.addView(weatherHeader, LinearLayout.LayoutParams(-1, -2))
        weatherCityLabel = TextView(this).apply {
            tag = "dz-home-metric-secondary"
            text = selectedCity().first
            textSize = 10f
            gravity = android.view.Gravity.CENTER
            setTextColor(foreground)
            alpha = .72f
            typeface = android.graphics.Typeface.create(arabic, android.graphics.Typeface.NORMAL)
        }
        weatherCard.addView(weatherCityLabel, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(4) })
        weatherLabel = TextView(this).apply {
            tag = "dz-home-metric-accent"
            text = "—°"
            textSize = 30f
            gravity = android.view.Gravity.CENTER
            setTextColor(accent)
            typeface = getLatinTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.BOLD) }
                ?: android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD)
            includeFontPadding = false
        }
        weatherCard.addView(weatherLabel, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(7) })
        weatherDetailLabel = TextView(this).apply {
            tag = "dz-home-metric-secondary"
            text = "جارٍ تحديث الأحوال الجوية"
            textSize = 11f
            gravity = android.view.Gravity.CENTER
            setTextColor(foreground)
            typeface = android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.NORMAL)
            maxLines = 2
        }
        weatherCard.addView(weatherDetailLabel, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(5) })

        val prayerCard = createMetricCard()
        val prayerHeader = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER
        }
        prayerHeader.addView(TextView(this).apply {
            tag = "dz-home-metric-icon"
            text = "mosque"
            textSize = 21f
            setTextColor(accent)
        })
        prayerHeader.addView(TextView(this).apply {
            tag = "dz-home-metric-title"
            text = "مواقيت الصلاة"
            textSize = 13f
            setTextColor(foreground)
            typeface = android.graphics.Typeface.create(arabic, android.graphics.Typeface.BOLD)
            setPadding(dp(6), 0, dp(6), 0)
        })
        prayerCard.addView(prayerHeader, LinearLayout.LayoutParams(-1, -2))
        prayerCityLabel = TextView(this).apply {
            tag = "dz-home-metric-secondary"
            text = selectedCity().first
            textSize = 10f
            gravity = android.view.Gravity.CENTER
            setTextColor(foreground)
            alpha = .72f
            typeface = android.graphics.Typeface.create(arabic, android.graphics.Typeface.NORMAL)
        }
        prayerCard.addView(prayerCityLabel, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(4) })
        prayerLabel = TextView(this).apply {
            tag = "dz-home-metric-accent"
            text = "بانتظار التحديث"
            textSize = 20f
            gravity = android.view.Gravity.CENTER
            setTextColor(accent)
            typeface = android.graphics.Typeface.create(arabic, android.graphics.Typeface.BOLD)
            includeFontPadding = false
            maxLines = 1
        }
        prayerCard.addView(prayerLabel, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(8) })
        prayerDetailLabel = TextView(this).apply {
            tag = "dz-home-metric-secondary"
            text = "الفجر  •  الظهر  •  العصر"
            textSize = 10f
            gravity = android.view.Gravity.CENTER
            setTextColor(foreground)
            alpha = .88f
            typeface = android.graphics.Typeface.create(arabic, android.graphics.Typeface.NORMAL)
            maxLines = 2
        }
        prayerCard.addView(prayerDetailLabel, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(6) })
        metricRow.addView(weatherCard, LinearLayout.LayoutParams(0, dp(164), 1f).apply { setMargins(dp(3), dp(2), dp(5), dp(2)) })
        metricRow.addView(prayerCard, LinearLayout.LayoutParams(0, dp(164), 1f).apply { setMargins(dp(5), dp(2), dp(3), dp(2)) })
        dashboard.addView(metricRow)
        dashboard.addView(TextView(this).apply {
            text = "۞   ✥   ❖   ✥   ۞"
            textSize = 13f
            gravity = android.view.Gravity.CENTER
            setTextColor(accent)
            alpha = .58f
            letterSpacing = .12f
        }, LinearLayout.LayoutParams(-1, dp(20)).apply { topMargin = dp(8) })
        body.addView(dashboard, LinearLayout.LayoutParams(-1, -2).apply { topMargin = dp(4); bottomMargin = dp(8) })
    }

    private val algerianWilayas = listOf(
        Triple("أدرار",27.8743,-0.2939),Triple("الشلف",36.1654,1.3345),Triple("الأغواط",33.8000,2.8650),Triple("أم البواقي",35.8750,7.1130),
        Triple("باتنة",35.5550,6.1741),Triple("بجاية",36.7510,5.0560),Triple("بسكرة",34.8500,5.7330),Triple("بشار",31.6167,-2.2167),
        Triple("البليدة",36.4700,2.8300),Triple("البويرة",36.3749,3.9020),Triple("تمنراست",22.7850,5.5220),Triple("تبسة",35.4042,8.1242),
        Triple("تلمسان",34.8888,-1.3169),Triple("تيارت",35.3710,1.3170),Triple("تيزي وزو",36.7167,4.0500),Triple("الجزائر",36.7538,3.0588),
        Triple("الجلفة",34.6700,3.2500),Triple("جيجل",36.8200,5.7700),Triple("سطيف",36.1900,5.4100),Triple("سعيدة",34.8300,0.1500),
        Triple("سكيكدة",36.8700,6.9100),Triple("سيدي بلعباس",35.1900,-0.6300),Triple("عنابة",36.9000,7.7667),Triple("قالمة",36.4600,7.4300),
        Triple("قسنطينة",36.3650,6.6147),Triple("المدية",36.2670,2.7500),Triple("مستغانم",35.9330,0.0900),Triple("المسيلة",35.7058,4.5419),
        Triple("معسكر",35.4000,0.1400),Triple("ورقلة",31.9500,5.3250),Triple("وهران",35.6971,-0.6308),Triple("البيض",33.6830,1.0190),
        Triple("إليزي",26.5000,8.4800),Triple("برج بوعريريج",36.0730,4.7610),Triple("بومرداس",36.7590,3.4770),Triple("الطارف",36.7670,8.3130),
        Triple("تندوف",27.6740,-8.1470),Triple("تيسمسيلت",35.6070,1.8100),Triple("الوادي",33.3680,6.8670),Triple("خنشلة",35.4350,7.1430),
        Triple("سوق أهراس",36.2860,7.9510),Triple("تيبازة",36.5890,2.4480),Triple("ميلة",36.4500,6.2600),Triple("عين الدفلى",36.2640,1.9680),
        Triple("النعامة",33.2660,-0.3160),Triple("عين تموشنت",35.3000,-1.1400),Triple("غرداية",32.4900,3.6700),Triple("غليزان",35.7370,0.5550),
        Triple("تيميمون",29.2600,0.2300),Triple("برج باجي مختار",21.3300,0.9500),Triple("أولاد جلال",34.4330,5.0670),Triple("بني عباس",30.1330,-2.1670),
        Triple("عين صالح",27.1970,2.4830),Triple("عين قزام",19.5700,5.7700),Triple("تقرت",33.1000,6.0600),Triple("جانت",24.5500,9.4800),
        Triple("المغير",33.9500,5.9200),Triple("المنيعة",30.5800,2.8800)
    )

    private fun selectedCity(): Triple<String, Double, Double> {
        val prefs = getSharedPreferences("dz-agent-app", Context.MODE_PRIVATE)
        if (prefs.getBoolean("gps-city", false)) {
            val lat = prefs.getString("gps-lat", null)?.toDoubleOrNull()
            val lon = prefs.getString("gps-lon", null)?.toDoubleOrNull()
            if (lat != null && lon != null) {
                val label = prefs.getString("gps-city-name", null)?.takeIf { it.isNotBlank() } ?: "موقعي الحالي"
                return Triple(label, lat, lon)
            }
        }
        val city = prefs.getString("city", "باتنة") ?: "باتنة"
        return algerianWilayas.firstOrNull { it.first == city } ?: algerianWilayas[4]
    }

    private fun showCityPicker() {
        val prefs = getSharedPreferences("dz-agent-app", Context.MODE_PRIVATE)
        val options = algerianWilayas.map { it.first }
        val surface = intArrayOf(0xFF101E33.toInt(), 0xFF10352D.toInt(), 0xFF2B1D40.toInt(), 0xFFFFFFFF.toInt())[activeThemeIndex]
        val foreground = if (activeThemeIndex == 3) 0xFF252B34.toInt() else AndroidColor.WHITE
        val accent = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())[activeThemeIndex]
        val container = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(14), dp(8), dp(14), dp(8))
            setBackgroundColor(surface)
        }
        val gpsButton = TextView(this).apply {
            text = "🛰️  تحديد موقعي تلقائياً عبر GPS"
            textSize = 14f
            gravity = android.view.Gravity.CENTER
            setTextColor(if (activeThemeIndex == 3) foreground else 0xFF101A29.toInt())
            typeface = getArabicTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.BOLD) } ?: android.graphics.Typeface.DEFAULT_BOLD
            background = android.graphics.drawable.GradientDrawable().apply { setColor(accent); cornerRadius = dp(14).toFloat() }
            setPadding(dp(12), dp(13), dp(12), dp(13))
        }
        container.addView(gpsButton, LinearLayout.LayoutParams(-1, -2).apply { bottomMargin = dp(10) })
        val search = android.widget.EditText(this).apply {
            hint = "ابحث عن الولاية..."
            textSize = 14f
            setSingleLine(true)
            setTextColor(foreground)
            setHintTextColor(if (activeThemeIndex == 3) 0xFF777777.toInt() else 0xFF9EACC0.toInt())
            typeface = getArabicTypeface() ?: android.graphics.Typeface.DEFAULT
            setPadding(dp(13), dp(10), dp(13), dp(10))
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor((accent and 0x00FFFFFF) or 0x14000000)
                cornerRadius = dp(13).toFloat()
                setStroke(dp(1), (accent and 0x00FFFFFF) or 0x77000000)
            }
        }
        container.addView(search, LinearLayout.LayoutParams(-1, dp(48)).apply { bottomMargin = dp(8) })
        val filtered = options.toMutableList()
        val adapter = object : android.widget.ArrayAdapter<String>(this, android.R.layout.simple_list_item_1, filtered) {
            override fun getView(position: Int, convertView: View?, parent: android.view.ViewGroup): View {
                val row = super.getView(position, convertView, parent) as TextView
                row.text = getItem(position)
                row.setTextColor(foreground)
                row.typeface = getArabicTypeface() ?: android.graphics.Typeface.DEFAULT
                row.textSize = 14f
                row.gravity = android.view.Gravity.RIGHT or android.view.Gravity.CENTER_VERTICAL
                row.setPadding(dp(12), dp(8), dp(12), dp(8))
                row.setBackgroundColor(surface)
                return row
            }
        }
        lateinit var locationDialog: android.app.AlertDialog
        val list = android.widget.ListView(this).apply {
            divider = android.graphics.drawable.ColorDrawable((accent and 0x00FFFFFF) or 0x33000000)
            dividerHeight = dp(1)
            this.adapter = adapter
            setBackgroundColor(surface)
            setOnItemClickListener { _, _, position, _ ->
                val selected = filtered[position]
                prefs.edit().putString("city", selected).putBoolean("gps-city", false)
                    .remove("gps-lat").remove("gps-lon").remove("gps-city-name").apply()
                locationDialog.dismiss()
                refreshDashboardData()
            }
        }
        container.addView(list, LinearLayout.LayoutParams(-1, dp(300)))
        locationDialog = android.app.AlertDialog.Builder(this)
            .setTitle("اختر الولاية الجزائرية")
            .setView(container)
            .setNegativeButton("إغلاق", null)
            .create()
        search.addTextChangedListener(object : android.text.TextWatcher {
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                filtered.clear()
                filtered.addAll(options.filter { it.contains(s?.toString()?.trim().orEmpty(), ignoreCase = true) })
                adapter.notifyDataSetChanged()
            }
            override fun afterTextChanged(s: android.text.Editable?) {}
        })
        gpsButton.setOnClickListener { locationDialog.dismiss(); requestGpsCity() }
        locationDialog.setOnShowListener { styleDialog(locationDialog) }
        locationDialog.show()
        styleDialog(locationDialog)
    }

    private fun requestGpsCity() {
        val fine = Manifest.permission.ACCESS_FINE_LOCATION
        val coarse = Manifest.permission.ACCESS_COARSE_LOCATION
        if (ContextCompat.checkSelfPermission(this, fine) != PackageManager.PERMISSION_GRANTED &&
            ContextCompat.checkSelfPermission(this, coarse) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(fine, coarse), GPS_CITY_REQUEST)
            Toast.makeText(this, "اسمح للتطبيق بالوصول إلى الموقع وسيبدأ التحديد تلقائياً.", Toast.LENGTH_LONG).show()
            return
        }
        val manager = getSystemService(Context.LOCATION_SERVICE) as android.location.LocationManager
        val enabledProviders = try { manager.getProviders(true) } catch (_: Exception) { emptyList<String>() }
        val provider = try {
            manager.getBestProvider(android.location.Criteria().apply {
                accuracy = android.location.Criteria.ACCURACY_COARSE
                isCostAllowed = false
            }, true) ?: enabledProviders.firstOrNull()
        } catch (_: SecurityException) { null }
        if (provider == null) {
            Toast.makeText(this, "فعّل خدمة الموقع في الهاتف ثم أعد المحاولة.", Toast.LENGTH_LONG).show()
            return
        }
        Toast.makeText(this, "جارٍ تحديد موقعك الحالي…", Toast.LENGTH_SHORT).show()
        var completed = false
        val listener = object : android.location.LocationListener {
            override fun onLocationChanged(location: android.location.Location) {
                if (completed) return
                completed = true
                try { manager.removeUpdates(this) } catch (_: Exception) {}
                saveGpsLocation(location)
            }
            @Deprecated("Deprecated by Android")
            override fun onStatusChanged(provider: String?, status: Int, extras: android.os.Bundle?) {}
            override fun onProviderEnabled(provider: String) {}
            override fun onProviderDisabled(provider: String) {}
        }
        try {
            val recent = enabledProviders.mapNotNull { name ->
                try { manager.getLastKnownLocation(name) } catch (_: Exception) { null }
            }.filter { System.currentTimeMillis() - it.time < 15 * 60 * 1000L }.maxByOrNull { it.time }
            if (recent != null && System.currentTimeMillis() - recent.time < 90 * 1000L) {
                completed = true
                saveGpsLocation(recent)
                return
            }
            manager.requestSingleUpdate(provider, listener, android.os.Looper.getMainLooper())
            dashboardHandler.postDelayed({
                if (!completed) {
                    completed = true
                    try { manager.removeUpdates(listener) } catch (_: Exception) {}
                    val fallback = enabledProviders.mapNotNull { name ->
                        try { manager.getLastKnownLocation(name) } catch (_: Exception) { null }
                    }.filter { System.currentTimeMillis() - it.time < 15 * 60 * 1000L }.maxByOrNull { it.time }
                    if (fallback != null) saveGpsLocation(fallback)
                    else Toast.makeText(this, "لم يصل موقع حديث. تحقق من تفعيل GPS وصلاحية الموقع.", Toast.LENGTH_LONG).show()
                }
            }, 18000L)
        } catch (_: SecurityException) {
            Toast.makeText(this, "تعذّر الوصول إلى الموقع. تحقق من الصلاحيات.", Toast.LENGTH_SHORT).show()
        } catch (_: Exception) {
            Toast.makeText(this, "تعذّر تشغيل تحديد الموقع على هذا الجهاز.", Toast.LENGTH_SHORT).show()
        }
    }

    private fun saveGpsLocation(location: android.location.Location) {
        val prefs = getSharedPreferences("dz-agent-app", Context.MODE_PRIVATE)
        prefs.edit().putBoolean("gps-city", true)
            .putString("gps-lat", location.latitude.toString())
            .putString("gps-lon", location.longitude.toString())
            .putString("gps-city-name", "موقعي الحالي").apply()
        refreshDashboardData()
        Thread {
            val label = try {
                if (android.location.Geocoder.isPresent()) {
                    @Suppress("DEPRECATION")
                    android.location.Geocoder(this, java.util.Locale("ar"))
                        .getFromLocation(location.latitude, location.longitude, 1)
                        ?.firstOrNull()?.let { address -> address.locality ?: address.subAdminArea ?: address.adminArea }
                } else null
            } catch (_: Exception) { null }
            if (!label.isNullOrBlank()) {
                prefs.edit().putString("gps-city-name", label).apply()
                runOnUiThread {
                    val selected = selectedCity()
                    if (prefs.getBoolean("gps-city", false) &&
                        kotlin.math.abs(selected.second - location.latitude) < 0.000001 &&
                        kotlin.math.abs(selected.third - location.longitude) < 0.000001) refreshDashboardData()
                }
            }
        }.start()
    }

    private fun refreshDashboardData() {
        val city = selectedCity()
        val requestId = ++dashboardRequestId
        cityLocationButton?.text = "📍  ${city.first}     تغيير الموقع  ⌄"
        weatherCityLabel?.text = city.first
        prayerCityLabel?.text = city.first
        weatherLabel?.text = "—°"
        weatherDetailLabel?.text = "جارٍ تحديث الأحوال الجوية…"
        prayerLabel?.text = "جارٍ التحديث"
        prayerDetailLabel?.text = "يتم جلب المواقيت لمدينتك…"
        Thread {
            try {
                val wUrl = java.net.URL("https://api.open-meteo.com/v1/forecast?latitude=${city.second}&longitude=${city.third}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=auto")
                val wJson = org.json.JSONObject(wUrl.openConnection().apply { connectTimeout = 8000; readTimeout = 8000 }.getInputStream().bufferedReader().use { it.readText() })
                val current = wJson.getJSONObject("current")
                val temp = current.optDouble("temperature_2m")
                val humidity = current.optInt("relative_humidity_2m")
                val code = current.optInt("weather_code")
                val condition = when (code) {
                    0 -> "صافٍ"; 1,2 -> "غائم جزئياً"; 3 -> "غائم"; 45,48 -> "ضباب"
                    51,53,55,56,57 -> "رذاذ"; 61,63,65,66,67 -> "أمطار"; 71,73,75,77 -> "ثلوج"
                    80,81,82 -> "زخات مطر"; 95,96,99 -> "عواصف رعدية"; else -> "حالة جوية متغيرة"
                }
                val pUrl = java.net.URL("https://api.aladhan.com/v1/timings?latitude=${city.second}&longitude=${city.third}&method=19")
                val pJson = org.json.JSONObject(pUrl.openConnection().apply { connectTimeout = 8000; readTimeout = 8000 }.getInputStream().bufferedReader().use { it.readText() })
                val times = pJson.getJSONObject("data").getJSONObject("timings")
                val prayers = listOf("الفجر" to "Fajr", "الظهر" to "Dhuhr", "العصر" to "Asr", "المغرب" to "Maghrib", "العشاء" to "Isha")
                val algeriaClock = java.text.SimpleDateFormat("HH:mm", java.util.Locale.US).apply { timeZone = java.util.TimeZone.getTimeZone("Africa/Algiers") }
                val now = algeriaClock.format(java.util.Date())
                val next = prayers.firstOrNull { (_, key) -> times.optString(key).take(5) > now } ?: prayers.first()
                val summary = prayers.joinToString("  •  ") { (name, key) -> "$name ${times.optString(key).take(5)}" }
                runOnUiThread {
                    if (requestId != dashboardRequestId) return@runOnUiThread
                    weatherCityLabel?.text = city.first
                    prayerCityLabel?.text = city.first
                    weatherLabel?.text = "${"%.1f".format(java.util.Locale.US, temp)}°"
                    weatherDetailLabel?.text = "$condition  •  الرطوبة $humidity%"
                    prayerLabel?.text = "${next.first}  ${times.optString(next.second).take(5)}"
                    prayerDetailLabel?.text = summary
                }
            } catch (_: Exception) {
                runOnUiThread {
                    if (requestId == dashboardRequestId) {
                        weatherCityLabel?.text = city.first
                        prayerCityLabel?.text = city.first
                        weatherLabel?.text = "—°"
                        weatherDetailLabel?.text = "تعذّر تحديث الطقس حالياً"
                        prayerLabel?.text = "غير متاح"
                        prayerDetailLabel?.text = "تعذّر تحميل المواقيت حالياً"
                    }
                }
            }
        }.start()
    }

    private fun getArabicFontFile(): java.io.File? {
        val target = java.io.File(cacheDir, "NotoNaskhArabic-Regular.ttf")
        return try {
            if (!target.exists() || target.length() < 100_000L) {
                assets.open("NotoNaskhArabic-Regular.ttf.b64").bufferedReader().use { reader ->
                    target.writeBytes(android.util.Base64.decode(reader.readText(), android.util.Base64.DEFAULT))
                }
            }
            target.takeIf { it.exists() && it.length() >= 100_000L }
        } catch (_: Exception) { null }
    }

    private fun getTypefaceFromAsset(assetName: String): android.graphics.Typeface? {
        return try {
            val target = java.io.File(cacheDir, assetName)
            if (!target.exists() || target.length() < 20_000L) {
                assets.open(assetName).use { input -> target.outputStream().use { output -> input.copyTo(output) } }
            }
            android.graphics.Typeface.createFromFile(target)
        } catch (_: Exception) { null }
    }

    private fun getNaskhTypeface(): android.graphics.Typeface? =
        getArabicFontFile()?.let { try { android.graphics.Typeface.createFromFile(it) } catch (_: Exception) { null } }

    private fun getDayScriptTypeface(): android.graphics.Typeface? {
        cachedDayScriptTypeface?.let { return it }
        val key = getSharedPreferences("dz-agent-app", 0).getString("day-font", "thuluth") ?: "thuluth"
        val asset = when (key) {
            "thuluth" -> "LaylaThuluthRegular.ttf"
            "katibeh" -> "Katibeh-Regular.ttf"
            "aref" -> "ArefRuqaa-Regular.ttf"
            "amiri" -> "Amiri-Regular.ttf"
            "naskh" -> "NotoNaskhArabic-Regular.ttf"
            "cairo" -> "Cairo-Variable.ttf"
            else -> "ArefRuqaa-Regular.ttf"
        }
        val font = if (key == "naskh") getNaskhTypeface() else getTypefaceFromAsset(asset)
        return (font ?: getNaskhTypeface())?.also { cachedDayScriptTypeface = it }
    }

    private fun getClockTypeface(): android.graphics.Typeface? {
        cachedClockTypeface?.let { return it }
        val key = getSharedPreferences("dz-agent-app", 0).getString("clock-font", "orbitron") ?: "orbitron"
        val asset = when (key) {
            "sharetech" -> "ShareTechMono-Regular.ttf"
            "montserrat" -> "Montserrat-Variable.ttf"
            "figtree" -> "Figtree-Variable.ttf"
            "rubik" -> "Rubik-Variable.ttf"
            "inter" -> "Inter-Variable.ttf"
            else -> "Orbitron-Variable.ttf"
        }
        return getTypefaceFromAsset(asset)?.also { cachedClockTypeface = it }
    }

    private fun getMaterialIconTypeface(): android.graphics.Typeface? {
        cachedMaterialIconTypeface?.let { return it }
        return getTypefaceFromAsset("MaterialSymbolsRounded.ttf")?.also { cachedMaterialIconTypeface = it }
    }

    private fun shellMaterialIcon(glyph: String): String? = when (glyph) {
        "☰" -> "menu"; "☷" -> "history"; "＋" -> "add"; "⌂" -> "home"; "⚙" -> "settings"
        "🔔" -> "notifications"; "↻" -> "refresh"; "★" -> "star"; "▤" -> "chat"; "◷" -> "schedule"
        else -> null
    }

    private fun getArabicTypeface(): android.graphics.Typeface? {
        cachedArabicTypeface?.let { return it }
        val key = getSharedPreferences("dz-agent-app", 0).getString("arabic-font", "cairo") ?: "cairo"
        val asset = when (key) {
            "tajawal" -> "Tajawal-Variable.ttf"
            "cairo" -> "Cairo-Variable.ttf"
            "amiri" -> "Amiri-Regular.ttf"
            "naskh" -> null
            else -> "IBMPlexSansArabic-Variable.ttf"
        }
        val font = if (asset == null) getNaskhTypeface() else getTypefaceFromAsset(asset)
        return (font ?: getNaskhTypeface())?.also { cachedArabicTypeface = it }
    }

    private fun getArabicFontBase64(): String? {
        cachedArabicFontBase64?.let { return it }
        return try {
            val key = getSharedPreferences("dz-agent-app", 0).getString("arabic-font", "cairo") ?: "cairo"
            val bytes = when (key) {
                "naskh" -> getArabicFontFile()?.readBytes()
                "tajawal" -> assets.open("Tajawal-Variable.ttf").use { it.readBytes() }
                "cairo" -> assets.open("Cairo-Variable.ttf").use { it.readBytes() }
                "amiri" -> assets.open("Amiri-Regular.ttf").use { it.readBytes() }
                else -> assets.open("IBMPlexSansArabic-Variable.ttf").use { it.readBytes() }
            }
            bytes?.let { android.util.Base64.encodeToString(it, android.util.Base64.NO_WRAP).also { encoded -> cachedArabicFontBase64 = encoded } }
        } catch (_: Exception) { null }
    }

    private fun getLatinTypeface(): android.graphics.Typeface? {
        cachedLatinTypeface?.let { return it }
        val key = getSharedPreferences("dz-agent-app", 0).getString("latin-font", "figtree") ?: "figtree"
        val asset = when (key) {
            "figtree" -> "Figtree-Variable.ttf"
            "rubik" -> "Rubik-Variable.ttf"
            "montserrat" -> "Montserrat-Variable.ttf"
            else -> "Inter-Variable.ttf"
        }
        return getTypefaceFromAsset(asset)?.also { cachedLatinTypeface = it }
    }

    private fun applyElegantTypeface(view: TextView) {
        val tag = view.tag as? String
        if (tag == "dz-shell-action" || tag == "dz-settings-icon" || tag == "dz-service-icon" || tag == "dz-home-metric-icon" || tag?.startsWith("dz-drawer-icon") == true || tag?.startsWith("dz-bottom-icon") == true) {
            val useMaterial = (tag == "dz-shell-action" && view.text?.toString() != "f") || tag == "dz-settings-icon" || tag == "dz-home-metric-icon" || tag?.startsWith("dz-bottom-icon") == true || getSharedPreferences("dz-agent-app", 0).getString("service-icons", "material") == "material"
            view.typeface = if (useMaterial) getMaterialIconTypeface() ?: android.graphics.Typeface.create("sans-serif-rounded", android.graphics.Typeface.BOLD) else android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD)
            return
        }
        if (view.tag == "day-script") {
            view.typeface = getDayScriptTypeface() ?: android.graphics.Typeface.create("cursive", android.graphics.Typeface.NORMAL)
            return
        }
        if (view.tag == "clock-script-primary" || view.tag == "clock-script-secondary") {
            val style = if (view.typeface?.isBold == true) android.graphics.Typeface.BOLD else android.graphics.Typeface.NORMAL
            view.typeface = getClockTypeface()?.let { android.graphics.Typeface.create(it, style) }
                ?: android.graphics.Typeface.create("sans-serif", style)
            return
        }
        if (view.tag == "naskh-date") {
            view.typeface = getNaskhTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.BOLD) }
                ?: android.graphics.Typeface.create("serif", android.graphics.Typeface.BOLD)
            return
        }
        val style = if (view.typeface?.isBold == true) android.graphics.Typeface.BOLD else android.graphics.Typeface.NORMAL
        val value = view.text?.toString().orEmpty()
        val arabic = value.any { it in '\u0600'..'\u06FF' || it in '\u0750'..'\u077F' || it in '\u08A0'..'\u08FF' }
        view.typeface = if (arabic) getArabicTypeface()?.let { android.graphics.Typeface.create(it, style) }
            ?: android.graphics.Typeface.create("sans-serif", style)
        else getLatinTypeface()?.let { android.graphics.Typeface.create(it, style) }
            ?: android.graphics.Typeface.create("sans-serif", style)
    }

    private fun applyNativeThemeTree(view: View, base: Int, surface: Int, accent: Int, light: Boolean) {
        // Home, loading and offline surfaces use their own coordinated palettes.
        if (view === homePanel || view === loadingOverlay || view === offlinePanel) return
        if (view is android.widget.ScrollView) view.setBackgroundColor(base)
        if (view is TextView) {
            val color = view.currentTextColor
            val luminance = (0.2126 * AndroidColor.red(color) + 0.7152 * AndroidColor.green(color) + 0.0722 * AndroidColor.blue(color)) / 255.0
            // Recolor free-standing labels on light surfaces, not glyphs on colored chips.
            if (view.tag == "dz-shell-action") {
                view.setTextColor(accent)
                view.background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(if (light) 0xFFFFFCF6.toInt() else surface)
                    cornerRadius = dp(13).toFloat()
                    setStroke(dp(1), (accent and 0x00FFFFFF) or 0x66000000)
                }
            } else if (view.background == null) {
                if (light && luminance > 0.52f) view.setTextColor(0xFF342D25.toInt())
                else if (light && luminance < 0.07f) view.setTextColor(0xFF342D25.toInt())
                else if (!light && luminance < 0.06f) view.setTextColor(0xFFE7EDF5.toInt())
            }
            applyElegantTypeface(view)
        }
        if (view is android.view.ViewGroup) {
            for (n in 0 until view.childCount) applyNativeThemeTree(view.getChildAt(n), base, surface, accent, light)
        }
    }


    private fun applyHomePanelTheme(index: Int) {
        if (!::homePanel.isInitialized) return
        val bases = intArrayOf(0xFF091321.toInt(), 0xFF071B18.toInt(), 0xFF160F25.toInt(), 0xFFF4F1EA.toInt())
        val accents = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())
        val heroColors = arrayOf(
            intArrayOf(0xFF1D4770.toInt(), 0xFF142B46.toInt(), 0xFF101C2E.toInt()),
            intArrayOf(0xFF1D5B4B.toInt(), 0xFF123A31.toInt(), 0xFF0B2822.toInt()),
            intArrayOf(0xFF513477.toInt(), 0xFF34234F.toInt(), 0xFF211735.toInt()),
            intArrayOf(0xFFFFFBF4.toInt(), 0xFFF4EBDD.toInt(), 0xFFE9DDCA.toInt())
        )
        val i = index.coerceIn(0, 3)
        val light = i == 3
        val primary = if (light) 0xFF30291F.toInt() else 0xFFF4F7FB.toInt()
        val secondary = if (light) 0xFF756A5B.toInt() else 0xFFAABBD0.toInt()
        val card = if (light) 0xFFFFFDF9.toInt() else intArrayOf(0xFF111F31.toInt(), 0xFF10352D.toInt(), 0xFF2B1D40.toInt())[i]
        val cardStroke = if (light) 0xFFD8C9B5.toInt() else intArrayOf(0xFF263B54.toInt(), 0xFF28594B.toInt(), 0xFF59436F.toInt())[i]
        fun walk(view: View) {
            when (view.tag as? String) {
                "dz-home-scroll", "dz-home-body" -> view.setBackgroundColor(bases[i])
                "dz-home-dashboard" -> view.background = android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.TL_BR, intArrayOf(if (light) 0xFFF4EBDD.toInt() else card, bases[i])).apply { cornerRadius = dp(26).toFloat(); setStroke(dp(1), cardStroke) }
                "dz-home-clock-panel" -> view.background = android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.TL_BR, intArrayOf(if (light) 0xFFFFFCF6.toInt() else cardStroke, card)).apply { cornerRadius = dp(22).toFloat(); setStroke(dp(1), accents[i]) }
                "dz-home-today-row" -> view.background = android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.LEFT_RIGHT, intArrayOf((accents[i] and 0x00FFFFFF) or 0x2A000000, (accents[i] and 0x00FFFFFF) or 0x10000000)).apply { cornerRadius = dp(18).toFloat(); setStroke(dp(1), (accents[i] and 0x00FFFFFF) or 0x66000000) }
                "dz-home-today-badge", "dz-home-city-action" -> {
                    (view as? TextView)?.setTextColor(0xFF101A29.toInt())
                    view.background = android.graphics.drawable.GradientDrawable().apply { setColor(accents[i]); cornerRadius = dp(if (view.tag == "dz-home-today-badge") 12 else 16).toFloat() }
                }
                "dz-home-metric-card" -> view.background = android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.TL_BR, intArrayOf(card, bases[i])).apply { cornerRadius = dp(21).toFloat(); setStroke(dp(1), accents[i]) }
                "dz-home-metric-icon" -> (view as? TextView)?.setTextColor(accents[i])
                "dz-home-metric-title" -> (view as? TextView)?.setTextColor(primary)
                "dz-home-metric-accent", "clock-script-primary", "day-script" -> (view as? TextView)?.setTextColor(accents[i])
                "clock-script-secondary", "naskh-date", "dz-home-clock-secondary", "dz-home-metric-secondary" -> (view as? TextView)?.setTextColor(secondary)
                "dz-home-hero" -> view.background = android.graphics.drawable.GradientDrawable(
                    android.graphics.drawable.GradientDrawable.Orientation.TL_BR, heroColors[i]
                ).apply {
                    cornerRadius = dp(22).toFloat()
                    setStroke(dp(1), if (light) 0xFFD6C2A5.toInt() else accents[i])
                }
                "dz-home-hero-title", "dz-home-section-title", "dz-home-service-title" ->
                    (view as? TextView)?.setTextColor(primary)
                "dz-home-hero-subtitle", "dz-home-section-note", "dz-home-service-subtitle", "dz-home-footer" ->
                    (view as? TextView)?.setTextColor(secondary)
                "dz-home-hero-link" -> (view as? TextView)?.setTextColor(if (light) 0xFF6E5637.toInt() else 0xFFE2EAF4.toInt())
                "dz-home-service-card" -> view.background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(card)
                    cornerRadius = dp(16).toFloat()
                    setStroke(dp(1), cardStroke)
                }
                "dz-home-service-icon-frame" -> view.background = android.graphics.drawable.GradientDrawable(
                    android.graphics.drawable.GradientDrawable.Orientation.TL_BR,
                    intArrayOf(if (light) 0xFFB18A57.toInt() else accents[i], if (light) 0xFF8B6330.toInt() else cardStroke, bases[i])
                ).apply { cornerRadius = dp(17).toFloat(); setStroke(dp(1), if (light) 0xFFD8C9B5.toInt() else (accents[i] and 0x00FFFFFF) or 0x88000000.toInt()) }
            }
            if (view is android.view.ViewGroup) for (n in 0 until view.childCount) walk(view.getChildAt(n))
        }
        fun applyFonts(view: View) {
            if (view is TextView) applyElegantTypeface(view)
            if (view is android.view.ViewGroup) for (n in 0 until view.childCount) applyFonts(view.getChildAt(n))
        }
        walk(homePanel)
        applyFonts(homePanel)
    }

    private fun applyShellChromeTheme(index: Int) {
        val light = index == 3
        val accent = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())[index]
        nativeHeader?.let { header ->
            header.background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.LEFT_RIGHT,
                intArrayOf(
                    intArrayOf(0xFF101E33.toInt(), 0xFF10352D.toInt(), 0xFF2B1D40.toInt(), 0xFFFFFCF6.toInt())[index],
                    intArrayOf(0xFF091321.toInt(), 0xFF071B18.toInt(), 0xFF160F25.toInt(), 0xFFF0E8DA.toInt())[index]
                )
            )
            fun walk(view: View) {
                if (view.tag == "dz-shell-action" && view is TextView) {
                    view.setTextColor(accent)
                    view.background = android.graphics.drawable.GradientDrawable().apply {
                        setColor(if (light) 0xFFFFFCF6.toInt() else intArrayOf(0xFF1A2B41.toInt(), 0xFF17483D.toInt(), 0xFF3B2855.toInt(), 0xFFFFF7EB.toInt())[index])
                        cornerRadius = dp(13).toFloat()
                        setStroke(dp(1), (accent and 0x00FFFFFF) or 0x66000000)
                    }
                    view.typeface = if (view.text?.toString() == "f") android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD) else getMaterialIconTypeface() ?: android.graphics.Typeface.create("sans-serif-rounded", android.graphics.Typeface.BOLD)
                }
                if (view is android.view.ViewGroup) for (n in 0 until view.childCount) walk(view.getChildAt(n))
            }
            walk(header)
        }
    }

    private fun applyDrawerTheme(index: Int) {
        if (!::drawer.isInitialized) return
        val light = index == 3
        val accent = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())[index]
        val panelTop = if (light) 0xFFFFFCF6.toInt() else intArrayOf(0xFF14243A.toInt(), 0xFF10352D.toInt(), 0xFF2B1D40.toInt())[index]
        val panelBottom = if (light) 0xFFF0E8DA.toInt() else intArrayOf(0xFF0C1727.toInt(), 0xFF071B18.toInt(), 0xFF160F25.toInt())[index]
        val activeSurface = if (light) 0xFFE8D8C1.toInt() else intArrayOf(0xFF23476B.toInt(), 0xFF1C5A4B.toInt(), 0xFF4A3268.toInt())[index]
        val iconSurface = if (light) 0xFFEDE3D5.toInt() else intArrayOf(0xFF1A2B41.toInt(), 0xFF164338.toInt(), 0xFF3B2855.toInt())[index]
        val brandSurface = if (light) 0xFFE9DDCA.toInt() else intArrayOf(0xFF1A3553.toInt(), 0xFF17483D.toInt(), 0xFF3B2855.toInt())[index]
        fun walk(view: View) {
            when (view.tag as? String) {
                "dz-drawer-panel" -> view.background = android.graphics.drawable.GradientDrawable(
                    android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM, intArrayOf(panelTop, panelBottom)
                ).apply { setCornerRadii(floatArrayOf(dp(22).toFloat(), dp(22).toFloat(), 0f, 0f, 0f, 0f, dp(22).toFloat(), dp(22).toFloat())) }
                "dz-drawer-brand" -> view.background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(brandSurface); cornerRadius = dp(17).toFloat()
                    setStroke(dp(1), if (light) 0xFFD0BFA6.toInt() else 0x665F83A8)
                }
                "dz-drawer-brand-title" -> (view as? TextView)?.setTextColor(if (light) 0xFF30291F.toInt() else AndroidColor.WHITE)
                "dz-drawer-brand-subtitle" -> (view as? TextView)?.setTextColor(if (light) 0xFF766A5A.toInt() else 0xFFB4C3D6.toInt())
                "dz-drawer-section" -> (view as? TextView)?.setTextColor(if (light) 0xFF8B6330.toInt() else 0xFF9CB1C9.toInt())
                "dz-drawer-row-active" -> view.background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(activeSurface); cornerRadius = dp(12).toFloat()
                }
                "dz-drawer-row" -> view.background = android.graphics.drawable.ColorDrawable(AndroidColor.TRANSPARENT)
                "dz-drawer-icon-active" -> {
                    (view as? TextView)?.setTextColor(if (light) accent else 0xFFFFD98A.toInt())
                    view.background = android.graphics.drawable.GradientDrawable().apply {
                        setColor(if (light) 0xFFF4E9D8.toInt() else activeSurface); cornerRadius = dp(10).toFloat()
                    }
                }
                "dz-drawer-icon" -> {
                    (view as? TextView)?.setTextColor(if (light) 0xFF756A5B.toInt() else 0xFFB5C4D7.toInt())
                    view.background = android.graphics.drawable.GradientDrawable().apply {
                        setColor(iconSurface); cornerRadius = dp(10).toFloat()
                    }
                }
                "dz-drawer-item-active" -> (view as? TextView)?.setTextColor(if (light) 0xFF352B20.toInt() else AndroidColor.WHITE)
                "dz-drawer-item" -> (view as? TextView)?.setTextColor(if (light) 0xFF40382F.toInt() else 0xFFD4DFEC.toInt())
                "dz-drawer-footer" -> (view as? TextView)?.setTextColor(if (light) 0xFF766A5B.toInt() else 0xFF8294AA.toInt())
            }
            if (view is android.view.ViewGroup) for (n in 0 until view.childCount) walk(view.getChildAt(n))
        }
        fun applyFonts(view: View) {
            if (view is TextView) applyElegantTypeface(view)
            if (view is android.view.ViewGroup) for (n in 0 until view.childCount) applyFonts(view.getChildAt(n))
        }
        walk(drawer)
        applyFonts(drawer)
    }

    private fun applyBottomBarTheme(index: Int) {
        if (!::bottomBar.isInitialized) return
        val light = index == 3
        val accent = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())[index]
        fun walk(view: View) {
            when (view.tag as? String) {
                "dz-bottom-icon-active" -> {
                    (view as? TextView)?.setTextColor(accent)
                    view.background = android.graphics.drawable.GradientDrawable().apply {
                        setColor(if (light) 0xFFE9DDCA.toInt() else 0xFF27466A.toInt()); cornerRadius = dp(11).toFloat()
                    }
                }
                "dz-bottom-icon" -> (view as? TextView)?.setTextColor(if (light) 0xFF756A5B.toInt() else 0xFF9EACC0.toInt())
                "dz-bottom-label-active" -> (view as? TextView)?.setTextColor(if (light) 0xFF352B20.toInt() else AndroidColor.WHITE)
                "dz-bottom-label" -> (view as? TextView)?.setTextColor(if (light) 0xFF71685D.toInt() else 0xFF9EACC0.toInt())
            }
            if (view is android.view.ViewGroup) for (n in 0 until view.childCount) walk(view.getChildAt(n))
        }
        fun applyIconFonts(view: View) {
            if (view is TextView && (view.tag as? String)?.startsWith("dz-bottom-icon") == true) {
                view.typeface = if (view.text?.toString() == "f") android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD) else getMaterialIconTypeface() ?: android.graphics.Typeface.create("sans-serif-rounded", android.graphics.Typeface.BOLD)
            } else if (view is TextView) applyElegantTypeface(view)
            if (view is android.view.ViewGroup) for (n in 0 until view.childCount) applyIconFonts(view.getChildAt(n))
        }
        walk(bottomBar)
        applyIconFonts(bottomBar)
    }

    private fun styleDialog(dialog: android.app.AlertDialog) {
        val light = activeThemeIndex == 3
        val surface = intArrayOf(0xFF101E33.toInt(), 0xFF10352D.toInt(), 0xFF2B1D40.toInt(), 0xFFFFFFFF.toInt())[activeThemeIndex]
        val foreground = if (light) 0xFF252B34.toInt() else AndroidColor.WHITE
        val accent = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())[activeThemeIndex]
        dialog.window?.setBackgroundDrawable(android.graphics.drawable.GradientDrawable().apply {
            setColor(surface); cornerRadius = dp(20).toFloat(); setStroke(dp(1), accent)
        })
        dialog.listView?.apply {
            setBackgroundColor(surface)
            setCacheColorHint(surface)
            divider = android.graphics.drawable.ColorDrawable((accent and 0x00FFFFFF) or 0x33000000)
        }
        dialog.window?.decorView?.post {
            dialog.window?.decorView?.let { styleDialogText(it, foreground) }
            for (id in listOf(-1, -2, -3)) dialog.getButton(id)?.apply {
                setTextColor(accent)
                typeface = getArabicTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.BOLD) } ?: android.graphics.Typeface.DEFAULT_BOLD
            }
            dialog.listView?.post {
                val list = dialog.listView
                if (list != null) for (index in 0 until list.childCount) styleDialogText(list.getChildAt(index), foreground)
            }
        }
    }

    private fun styleDialogText(view: View, foreground: Int) {
        if (view is TextView) {
            view.setTextColor(foreground)
            applyElegantTypeface(view)
        }
        if (view is android.view.ViewGroup) for (n in 0 until view.childCount) styleDialogText(view.getChildAt(n), foreground)
    }

    private fun currentLanguage(): String =
        getSharedPreferences("dz-agent-app", 0).getString("language", "ar") ?: "ar"

    private fun tr(value: String): String {
        val translations = mapOf(
            "fr" to mapOf(
                "فتح القائمة" to "Ouvrir le menu", "سجل المحادثات" to "Historique des conversations",
                "محادثة جديدة" to "Nouvelle conversation", "صفحة المطور على Facebook" to "Page du développeur sur Facebook",
                "شهادة DZ AGENT" to "Certificat DZ AGENT", "الرئيسية" to "Accueil", "إعدادات التطبيق" to "Paramètres",
                "منصتك الذكية الجزائرية" to "Votre plateforme intelligente algérienne", "كل أدواتك الذكية،\\nبتجربة واحدة." to "Tous vos outils intelligents,\\nune seule expérience.",
                "مساعد ذكي، إبداع، معرفة وترفيه — تنقّل بسهولة بين أقسام DZ AGENT." to "IA, création, savoir et divertissement — explorez DZ AGENT.",
                "✦  ابدأ مع DZ AGENT" to "✦  Commencer avec DZ AGENT", "استكشف الأقسام  ←" to "Explorer les sections  ←",
                "المساعد والتواصل" to "Assistant et communication", "ابدأ محادثتك وتواصل مع المنصة" to "Discutez et contactez la plateforme",
                "الإبداع والإنتاجية" to "Créativité et productivité", "أنجز أعمالك بأدوات متخصصة" to "Réalisez vos projets avec des outils dédiés",
                "المشاهدة والترفيه" to "Vidéo et divertissement", "محتوى مرئي وتجارب تفاعلية" to "Vidéos et expériences interactives",
                "المعرفة والمنصة" to "Savoir et plateforme", "معلوماتك وإعدادات وتجربة المنصة" to "Informations, paramètres et expérience",
                "المساعد الذكي" to "Assistant intelligent", "محادثات مباشرة" to "Discussions en direct", "واجهة الدردشة" to "Interface de chat",
                "مجموعة الأدوات" to "Boîte à outils", "إنشاء المواقع" to "Création de sites", "استخراج النصوص" to "Extraction de texte",
                "الجداول الذكية" to "Tableurs intelligents", "مشاريع ومستودعات" to "Projets et dépôts", "استوديو الوسائط" to "Studio multimédia",
                "ملفاتك ومشاريعك" to "Vos fichiers et projets", "أفلام ووثائقيات" to "Films et documentaires",
                "تحليل فيديوهات YouTube" to "Analyse de vidéos YouTube", "ألعاب لغوية" to "Jeux linguistiques",
                "ألعاب ثلاثية الأبعاد" to "Jeux 3D", "إذاعات مباشرة" to "Radios en direct",
                "القرآن والحديث والأذكار" to "Coran, hadiths et invocations", "ملخص الاستخدام" to "Résumé d’utilisation",
                "حول المنصة" to "À propos de la plateforme", "القائمة الرئيسية" to "Menu principal",
                "الأدوات والإبداع" to "Outils et création", "المشاهدة والترفيه" to "Visionnage et divertissement", "المعرفة والمنصة" to "Connaissances et plateforme", "الرئيسية" to "Accueil", "DZ AGENT" to "DZ AGENT", "DZ CHAT" to "DZ CHAT", "المحادثة" to "Discussion", "WEB BUILDER" to "Créateur de sites", "OCR DZ" to "OCR DZ", "DZ EXCEL" to "DZ EXCEL", "DZ GITHUB" to "DZ GITHUB", "DZ MEDIA" to "DZ MEDIA", "مشاريعي" to "Mes projets", "DZ VISION" to "DZ VISION", "DZ TUBE" to "DZ TUBE", "DZ LE3BA" to "DZ LE3BA", "DZ 3D G" to "DZ 3D G", "DZ RADIO" to "DZ RADIO", "موسوعة المسلم" to "Encyclopédie du musulman", "الإحصائيات" to "Statistiques", "الشهادة" to "Certificat", "المقارنة" to "Comparaison", "صفحة المطور على Facebook" to "Page du développeur sur Facebook", "صُنع في الجزائر 🇩🇿" to "Fait en Algérie 🇩🇿", "منصتك الذكية الجزائرية" to "Votre plateforme intelligente algérienne", "عن DZ AGENT" to "À propos de DZ AGENT",
                "الأقسام" to "Sections", "المساعد" to "Assistant", "الأدوات" to "Outils",
                "إعدادات DZ AGENT" to "Paramètres de DZ AGENT", "الثيمات والألوان" to "Thèmes et couleurs",
                "لغة التطبيق" to "Langue de l’application", "سطوع الشاشة" to "Luminosité de l’écran", "صوت الوسائط" to "Son des médias", "يمكنك كتم أو تشغيل صوت عناصر الفيديو والصوت داخل صفحات الموقع." to "Coupez ou activez le son des vidéos et éléments audio du site.", "تشغيل الصوت" to "Activer le son", "كتم الصوت" to "Couper le son",
                "مسح ذاكرة WebView" to "Vider le cache WebView", "التنزيلات" to "Téléchargements",
                "حول DZ AGENT" to "À propos de DZ AGENT", "اختر الثيم" to "Choisir un thème",
                "أزرق ليلي وذهبي" to "Bleu nuit et or", "زمردي" to "Émeraude", "بنفسجي ملكي" to "Violet royal",
                "فاتح" to "Clair", "إلغاء" to "Annuler", "إغلاق" to "Fermer", "رجوع" to "Retour",
                "مسح" to "Effacer", "تم مسح الكاش" to "Cache effacé", "إعادة المحاولة" to "Réessayer",
                "لا يوجد اتصال بالإنترنت" to "Aucune connexion Internet", "تعذّر الاتصال بـ DZ AGENT" to "Connexion à DZ AGENT impossible",
                "تحقق من اتصال الإنترنت ثم أعد المحاولة. عند عودة الاتصال ستتمكن من استخدام الموقع بكامل وظائفه." to "Vérifiez votre connexion puis réessayez. Le site sera disponible dès le retour du réseau.",
                "صندوق الوارد" to "Boîte de réception", "مرحباً بك في DZ AGENT" to "Bienvenue sur DZ AGENT",
                "أول منصة ذكاء اصطناعي جزائرية — تفهم الدارجة والعربية والفرنسية.\\nاسأل بلغتك المفضلة." to "La première plateforme IA algérienne — elle comprend la darija, l’arabe et le français.\\nPosez vos questions dans votre langue.",
                "بنّاء المواقع بالـ AI" to "Créateur de sites par IA", "أنشئ موقعاً احترافياً كاملاً، ثم احفظه أو حمّله مباشرة." to "Créez un site professionnel complet, puis enregistrez-le ou téléchargez-le.",
                "أخبار الجزائر المباشرة" to "Actualités algériennes en direct", "تابع آخر الأخبار والمستجدات من مصادر متعددة عبر DZ AGENT." to "Suivez les dernières actualités de plusieurs sources avec DZ AGENT.",
                "القرآن الكريم + الأدوات" to "Coran et outils", "استكشف القرآن والأذكار والأدوات الذكية واستخراج النصوص من الصور وأكثر." to "Découvrez le Coran, les invocations, les outils IA, l’extraction de texte et plus.",
                "أنت جاهز! ابدأ الآن" to "Tout est prêt !", "اختر أي قسم من الصفحة الرئيسية، أو افتح المساعد الذكي لبدء محادثتك." to "Choisissez une section de l’accueil ou ouvrez l’assistant pour commencer.",
                "ابدأ الآن 🚀" to "Commencer 🚀", "التالي  ›" to "Suivant  ›", "‹ السابق" to "‹ Précédent", "تخطّي" to "Passer",
                "صندوق الوارد" to "Boîte de réception", "التنزيلات" to "Téléchargements", "لا توجد تنزيلات حتى الآن." to "Aucun téléchargement pour le moment.",
                "ملف بدون اسم" to "Fichier sans nom", "مكتمل" to "Terminé", "جارٍ" to "En cours", "جارٍ التنزيل" to "Téléchargement en cours",
                "بانتظار البدء" to "En attente", "متوقف مؤقتاً" to "En pause", "تعذّر التنزيل" to "Échec du téléchargement",
                "فتح الملف" to "Ouvrir le fichier", "إعادة تسمية / حفظ باسم" to "Renommer / Enregistrer sous",
                "حذف الملف والتنزيل" to "Supprimer le fichier", "إدارة التنزيل" to "Gérer le téléchargement",
                "رجوع" to "Retour", "حسناً" to "OK", "حذف" to "Supprimer", "إلغاء" to "Annuler",
                "الملف لم يكتمل تنزيله بعد" to "Le téléchargement n’est pas terminé",
                "لا يوجد تطبيق مناسب لفتح هذا الملف" to "Aucune application compatible pour ouvrir ce fichier",
                "انتظر حتى يكتمل التنزيل قبل إعادة التسمية" to "Attendez la fin du téléchargement avant de renommer",
                "تعذّر الوصول إلى الملف" to "Impossible d’accéder au fichier", "مدير الملفات غير متاح" to "Gestionnaire de fichiers indisponible",
                "سيُحذف الملف المنزّل نهائياً من سجل التنزيلات والجهاز. هل تريد المتابعة؟" to "Le fichier sera définitivement supprimé de l’appareil et de l’historique. Continuer ?",
                "تم حفظ النسخة بالاسم والمكان الجديدين" to "Le fichier a été enregistré sous le nouveau nom et emplacement",
                "تعذّر نسخ الملف؛ احتفظنا بالنسخة الأصلية" to "Copie impossible ; le fichier original a été conservé",
                "رسالة من فريق التطوير" to "Message de l’équipe de développement",
                "استكشف المساعد الذكي وأقسام المنصة من القائمة الرئيسية." to "Découvrez l’assistant et les sections depuis le menu principal.",
                "يتم تطوير تجربة Android تدريجياً مع الحفاظ على وظائف الموقع. ستظهر هنا إعلانات المنصة التي تُضاف إلى التطبيق." to "L’expérience Android évolue progressivement sans supprimer les fonctions du site. Les annonces ajoutées à l’application apparaîtront ici.",
                "حسناً" to "OK", "اختيار ملف" to "Choisir un fichier", "جارٍ تحضير تجربتك..." to "Préparation de votre expérience...",
                "نوع رابط التنزيل غير مدعوم" to "Type de lien de téléchargement non pris en charge",
                "تنزيل من DZ AGENT" to "Téléchargement depuis DZ AGENT",
                "بدأ التنزيل — تابع حالته من الإشعارات" to "Téléchargement démarré — suivez sa progression dans les notifications",
                "تعذّر بدء التنزيل" to "Impossible de démarrer le téléchargement",
                "تم حفظ اللغة. تعريب جميع النصوص سيُستكمل ضمن المرحلة التالية." to "Langue enregistrée. L’interface a été actualisée."
            ),
            "en" to mapOf(
                "فتح القائمة" to "Open menu", "سجل المحادثات" to "Chat history", "محادثة جديدة" to "New chat",
                "صفحة المطور على Facebook" to "Developer Facebook page", "شهادة DZ AGENT" to "DZ AGENT certificate",
                "الرئيسية" to "Home", "إعدادات التطبيق" to "App settings", "منصتك الذكية الجزائرية" to "Your Algerian AI platform",
                "كل أدواتك الذكية،\\nبتجربة واحدة." to "All your smart tools,\\nin one experience.",
                "مساعد ذكي، إبداع، معرفة وترفيه — تنقّل بسهولة بين أقسام DZ AGENT." to "AI, creativity, knowledge and entertainment — explore DZ AGENT.",
                "✦  ابدأ مع DZ AGENT" to "✦  Start with DZ AGENT", "استكشف الأقسام  ←" to "Explore sections  ←",
                "المساعد والتواصل" to "Assistant & communication", "ابدأ محادثتك وتواصل مع المنصة" to "Start a chat and connect with the platform",
                "الإبداع والإنتاجية" to "Creativity & productivity", "أنجز أعمالك بأدوات متخصصة" to "Get things done with specialized tools",
                "المشاهدة والترفيه" to "Watch & entertainment", "محتوى مرئي وتجارب تفاعلية" to "Video content and interactive experiences",
                "المعرفة والمنصة" to "Knowledge & platform", "معلوماتك وإعدادات وتجربة المنصة" to "Information, settings and platform experience",
                "المساعد الذكي" to "AI assistant", "محادثات مباشرة" to "Live conversations", "واجهة الدردشة" to "Chat interface",
                "مجموعة الأدوات" to "Toolbox", "إنشاء المواقع" to "Website builder", "استخراج النصوص" to "Text extraction",
                "الجداول الذكية" to "Smart spreadsheets", "مشاريع ومستودعات" to "Projects & repositories", "استوديو الوسائط" to "Media studio",
                "ملفاتك ومشاريعك" to "Your files and projects", "أفلام ووثائقيات" to "Movies & documentaries",
                "تحليل فيديوهات YouTube" to "YouTube video analysis", "ألعاب لغوية" to "Language games",
                "ألعاب ثلاثية الأبعاد" to "3D games", "إذاعات مباشرة" to "Live radio",
                "القرآن والحديث والأذكار" to "Quran, hadith & supplications", "ملخص الاستخدام" to "Usage overview",
                "حول المنصة" to "About the platform", "القائمة الرئيسية" to "Main menu", "الأدوات والإبداع" to "Tools & creativity",
                "المشاهدة والترفيه" to "Watch & entertainment", "المعرفة والمنصة" to "Knowledge & platform", "الرئيسية" to "Home", "DZ AGENT" to "DZ AGENT", "DZ CHAT" to "DZ CHAT", "المحادثة" to "Chat", "WEB BUILDER" to "WEB BUILDER", "OCR DZ" to "OCR DZ", "DZ EXCEL" to "DZ EXCEL", "DZ GITHUB" to "DZ GITHUB", "DZ MEDIA" to "DZ MEDIA", "مشاريعي" to "My projects", "DZ VISION" to "DZ VISION", "DZ TUBE" to "DZ TUBE", "DZ LE3BA" to "DZ LE3BA", "DZ 3D G" to "DZ 3D G", "DZ RADIO" to "DZ RADIO", "موسوعة المسلم" to "Muslim encyclopedia", "الإحصائيات" to "Statistics", "الشهادة" to "Certificate", "المقارنة" to "Comparison", "صفحة المطور على Facebook" to "Developer Facebook page", "صُنع في الجزائر 🇩🇿" to "Made in Algeria 🇩🇿", "منصتك الذكية الجزائرية" to "Your Algerian AI platform",
                "عن DZ AGENT" to "About DZ AGENT", "الأقسام" to "Sections", "المساعد" to "Assistant", "الأدوات" to "Tools",
                "إعدادات DZ AGENT" to "DZ AGENT settings", "الثيمات والألوان" to "Themes & colors",
                "لغة التطبيق" to "App language", "سطوع الشاشة" to "Screen brightness", "صوت الوسائط" to "Media sound", "يمكنك كتم أو تشغيل صوت عناصر الفيديو والصوت داخل صفحات الموقع." to "Mute or enable sound for video and audio elements on website pages.", "تشغيل الصوت" to "Enable sound", "كتم الصوت" to "Mute sound", "مسح ذاكرة WebView" to "Clear WebView cache",
                "التنزيلات" to "Downloads", "حول DZ AGENT" to "About DZ AGENT", "اختر الثيم" to "Choose theme",
                "أزرق ليلي وذهبي" to "Midnight blue & gold", "زمردي" to "Emerald", "بنفسجي ملكي" to "Royal purple",
                "فاتح" to "Light", "إلغاء" to "Cancel", "إغلاق" to "Close", "رجوع" to "Back", "مسح" to "Clear",
                "تم مسح الكاش" to "Cache cleared", "إعادة المحاولة" to "Retry", "لا يوجد اتصال بالإنترنت" to "No internet connection",
                "تعذّر الاتصال بـ DZ AGENT" to "Could not connect to DZ AGENT",
                "تحقق من اتصال الإنترنت ثم أعد المحاولة. عند عودة الاتصال ستتمكن من استخدام الموقع بكامل وظائفه." to "Check your internet connection and try again. The site will be available when connectivity returns.",
                "صندوق الوارد" to "Inbox", "مرحباً بك في DZ AGENT" to "Welcome to DZ AGENT",
                "أول منصة ذكاء اصطناعي جزائرية — تفهم الدارجة والعربية والفرنسية.\\nاسأل بلغتك المفضلة." to "Algeria’s AI platform — understands Darija, Arabic and French.\\nAsk in your preferred language.",
                "بنّاء المواقع بالـ AI" to "AI website builder", "أنشئ موقعاً احترافياً كاملاً، ثم احفظه أو حمّله مباشرة." to "Create a complete professional website, then save or download it.",
                "أخبار الجزائر المباشرة" to "Live Algerian news", "تابع آخر الأخبار والمستجدات من مصادر متعددة عبر DZ AGENT." to "Follow the latest updates from multiple sources with DZ AGENT.",
                "القرآن الكريم + الأدوات" to "Quran & tools", "استكشف القرآن والأذكار والأدوات الذكية واستخراج النصوص من الصور وأكثر." to "Explore Quran, supplications, AI tools, image text extraction and more.",
                "أنت جاهز! ابدأ الآن" to "You’re ready!", "اختر أي قسم من الصفحة الرئيسية، أو افتح المساعد الذكي لبدء محادثتك." to "Choose a section on the home screen or open the assistant to start chatting.",
                "ابدأ الآن 🚀" to "Get started 🚀", "التالي  ›" to "Next  ›", "‹ السابق" to "‹ Previous", "تخطّي" to "Skip",
                "التنزيلات" to "Downloads", "لا توجد تنزيلات حتى الآن." to "No downloads yet.",
                "ملف بدون اسم" to "Unnamed file", "مكتمل" to "Completed", "جارٍ" to "In progress", "جارٍ التنزيل" to "Downloading",
                "بانتظار البدء" to "Pending", "متوقف مؤقتاً" to "Paused", "تعذّر التنزيل" to "Download failed",
                "فتح الملف" to "Open file", "إعادة تسمية / حفظ باسم" to "Rename / Save as",
                "حذف الملف والتنزيل" to "Delete file and download", "إدارة التنزيل" to "Manage download",
                "رجوع" to "Back", "حسناً" to "OK", "حذف" to "Delete", "إلغاء" to "Cancel",
                "الملف لم يكتمل تنزيله بعد" to "The download is not complete yet",
                "لا يوجد تطبيق مناسب لفتح هذا الملف" to "No compatible app can open this file",
                "انتظر حتى يكتمل التنزيل قبل إعادة التسمية" to "Wait for the download to finish before renaming",
                "تعذّر الوصول إلى الملف" to "Could not access the file", "مدير الملفات غير متاح" to "File manager unavailable",
                "سيُحذف الملف المنزّل نهائياً من سجل التنزيلات والجهاز. هل تريد المتابعة؟" to "This will permanently delete the downloaded file from the device and download history. Continue?",
                "تم حفظ النسخة بالاسم والمكان الجديدين" to "The file was saved with the new name and location",
                "تعذّر نسخ الملف؛ احتفظنا بالنسخة الأصلية" to "Could not copy the file; the original was kept",
                "رسالة من فريق التطوير" to "Message from the development team",
                "استكشف المساعد الذكي وأقسام المنصة من القائمة الرئيسية." to "Explore the AI assistant and platform sections from the main menu.",
                "يتم تطوير تجربة Android تدريجياً مع الحفاظ على وظائف الموقع. ستظهر هنا إعلانات المنصة التي تُضاف إلى التطبيق." to "The Android experience is being improved while preserving website features. Platform announcements added to the app will appear here.",
                "حسناً" to "OK", "اختيار ملف" to "Choose file", "جارٍ تحضير تجربتك..." to "Preparing your experience...",
                "نوع رابط التنزيل غير مدعوم" to "Unsupported download link type",
                "تنزيل من DZ AGENT" to "Download from DZ AGENT",
                "بدأ التنزيل — تابع حالته من الإشعارات" to "Download started — track progress in notifications",
                "تعذّر بدء التنزيل" to "Could not start the download"
            )
        )
        return translations[currentLanguage()]?.get(value) ?: value
    }

    private fun localizeNativeUi() {
        if (currentLanguage() == "ar" || !::root.isInitialized) return
        fun visit(view: View) {
            if (view is TextView) {
                val original = view.text?.toString() ?: return
                view.text = tr(original)
                view.contentDescription = view.contentDescription?.toString()?.let { tr(it) }
            }
            if (view is android.view.ViewGroup) {
                for (index in 0 until view.childCount) visit(view.getChildAt(index))
            }
        }
        visit(root)
    }

    private fun showLanguagePicker() {
        val names=arrayOf("العربية","Français","English"); val codes=arrayOf("ar","fr","en")
        val old=currentLanguage()
        val dialog = android.app.AlertDialog.Builder(this).setTitle(tr("لغة التطبيق"))
            .setSingleChoiceItems(names,codes.indexOf(old).coerceAtLeast(0)){d,i->
                getSharedPreferences("dz-agent-app",0).edit().putString("language",codes[i]).apply()
                d.dismiss()
                recreate()
            }.setNegativeButton(tr("إلغاء"),null).create()
        dialog.setOnShowListener { styleDialog(dialog) }
        dialog.show()
        styleDialog(dialog)
    }

    private fun applySavedBrightness() {
        val value = getSharedPreferences("dz-agent-app", 0).getInt("screen-brightness", 70)
        window.attributes = window.attributes.apply {
            screenBrightness = value.coerceIn(10, 100) / 100f
        }
    }

    private fun showBrightnessControl() {
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val seek = android.widget.SeekBar(this).apply {
            max = 100
            progress = prefs.getInt("screen-brightness", 70).coerceIn(10, 100)
        }
        val valueLabel = TextView(this).apply {
            text = seek.progress.toString() + "%"
            gravity = android.view.Gravity.CENTER
            textSize = 13f
        }
        seek.setOnSeekBarChangeListener(object : android.widget.SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(bar: android.widget.SeekBar?, value: Int, fromUser: Boolean) {
                val safe = value.coerceIn(10, 100)
                valueLabel.text = safe.toString() + "%"
                if (fromUser) setWindowBrightness(safe)
            }
            override fun onStartTrackingTouch(bar: android.widget.SeekBar?) {}
            override fun onStopTrackingTouch(bar: android.widget.SeekBar?) {}
        })
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(22), dp(12), dp(22), dp(8))
            addView(valueLabel)
            addView(seek)
        }
        val dialog = android.app.AlertDialog.Builder(this).setTitle(tr("سطوع الشاشة")).setView(box)
            .setPositiveButton(tr("حفظ")) { _, _ ->
                prefs.edit().putInt("screen-brightness", seek.progress.coerceIn(10, 100)).apply()
                setWindowBrightness(seek.progress)
            }
            .setNegativeButton(tr("إلغاء")) { _, _ -> applySavedBrightness() }.create()
        dialog.setOnShowListener { styleDialog(dialog) }
        dialog.show()
        styleDialog(dialog)
    }

    private fun setWindowBrightness(value: Int) {
        val params = window.attributes
        params.screenBrightness = value.coerceIn(10, 100) / 100f
        window.attributes = params
    }

    private fun showClockStylePicker() {
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val labels = arrayOf(tr("رقمية أنيقة"))
        val values = arrayOf("digital")
        val dialog = android.app.AlertDialog.Builder(this).setTitle(tr("نمط الساعة"))
            .setSingleChoiceItems(labels, values.indexOf(prefs.getString("clock-style", "digital")).coerceAtLeast(0)) { d, which ->
                prefs.edit().putString("clock-style", values[which]).apply()
                refreshClockStyle()
                d.dismiss()
            }.setNegativeButton(tr("إغلاق"), null).create()
        dialog.setOnShowListener { styleDialog(dialog) }
        dialog.show()
        styleDialog(dialog)
    }

    private fun showArabicFontPicker() {
        val labels = arrayOf("Cairo — الافتراضي", "Tajawal", "IBM Plex Sans Arabic", "Noto Naskh Arabic", "Amiri")
        val keys = arrayOf("cairo", "tajawal", "ibm", "naskh", "amiri")
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val selected = keys.indexOf(prefs.getString("arabic-font", "cairo")).coerceAtLeast(0)
        val dialog = android.app.AlertDialog.Builder(this).setTitle("اختر الخط العربي")
            .setSingleChoiceItems(labels, selected) { d, which ->
                prefs.edit().putString("arabic-font", keys[which]).apply()
                cachedArabicTypeface = null
                cachedArabicFontBase64 = null
                applyTheme(activeThemeIndex)
                applyAgentAndroidStyle()
                d.dismiss()
                Toast.makeText(this, "تم تطبيق الخط العربي", Toast.LENGTH_SHORT).show()
            }.setNegativeButton(tr("إغلاق"), null).create()
        dialog.show(); styleDialog(dialog)
    }

    private fun showLatinFontPicker() {
        val labels = arrayOf("Figtree — الافتراضي", "Inter", "Rubik", "Montserrat")
        val keys = arrayOf("figtree", "inter", "rubik", "montserrat")
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val selected = keys.indexOf(prefs.getString("latin-font", "figtree")).coerceAtLeast(0)
        val dialog = android.app.AlertDialog.Builder(this).setTitle("Choose Latin font")
            .setSingleChoiceItems(labels, selected) { d, which ->
                prefs.edit().putString("latin-font", keys[which]).apply()
                cachedLatinTypeface = null
                cachedLatinFontBase64 = null
                applyTheme(activeThemeIndex)
                applyAgentAndroidStyle()
                d.dismiss()
                Toast.makeText(this, "Latin font applied", Toast.LENGTH_SHORT).show()
            }.setNegativeButton(tr("إغلاق"), null).create()
        dialog.show(); styleDialog(dialog)
    }

    private fun showServiceIconPicker() {
        val labels = arrayOf("Material Symbols Rounded", "زخارف الزليج الجزائري", "أيقونات بسيطة", "أيقونات ملونة")
        val keys = arrayOf("material", "zellige", "classic", "emoji")
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val selected = keys.indexOf(prefs.getString("service-icons", "material")).coerceAtLeast(0)
        val dialog = android.app.AlertDialog.Builder(this).setTitle("نوع أيقونات الخدمات")
            .setSingleChoiceItems(labels, selected) { d, which ->
                prefs.edit().putString("service-icons", keys[which]).apply()
                d.dismiss()
                recreate()
            }.setNegativeButton(tr("إغلاق"), null).create()
        dialog.show(); styleDialog(dialog)
    }

    private fun styledServiceIcon(defaultIcon: String, route: String): String {
        return when (getSharedPreferences("dz-agent-app", 0).getString("service-icons", "material")) {
            "zellige" -> when (route) {
                "/dz-agent" -> "۞"; "/dzchat" -> "✥"; "/chat" -> "❖"; "/tools" -> "✣"
                "/web-builder" -> "✧"; "/ocr-dz" -> "◇"; "/excel" -> "✦"; "/github-agent" -> "۞"
                "/media" -> "✺"; "/my-projects" -> "❈"; "/dz-cinema" -> "✹"; "/dz-tube" -> "✧"
                "/le3ba" -> "✥"; "/dz-3d-g" -> "✺"; "/radio" -> "❋"; "/quran" -> "۞"
                "/stats" -> "❖"; "/certificate" -> "✦"; "/benchmark" -> "✣"; "/about" -> "❈"
                else -> "✥"
            }
            "material" -> when (route) {
                "/dz-agent" -> "smart_toy"; "/dzchat", "/chat" -> "forum"; "/tools" -> "build"; "/web-builder" -> "language"
                "/ocr-dz" -> "document_scanner"; "/excel" -> "table_chart"; "/github-agent" -> "code"; "/media" -> "palette"
                "/my-projects" -> "folder_open"; "/dz-cinema" -> "movie"; "/dz-tube" -> "smart_display"; "/le3ba", "/dz-3d-g" -> "sports_esports"
                "/radio" -> "radio"; "/quran" -> "menu_book"; "/stats" -> "analytics"; "/certificate" -> "workspace_premium"
                "/benchmark" -> "speed"; "/about" -> "info"; "/" -> "home"; else -> "apps"
            }
            "emoji" -> when (route) {
                "/dz-agent" -> "🤖"; "/dzchat", "/chat" -> "💬"; "/tools" -> "🧰"; "/web-builder" -> "🌐"
                "/ocr-dz" -> "📷"; "/excel" -> "📊"; "/github-agent" -> "⌘"; "/media" -> "🎨"
                "/my-projects" -> "📁"; "/dz-cinema" -> "🎬"; "/dz-tube" -> "▶"; "/le3ba", "/dz-3d-g" -> "🎮"
                "/radio" -> "📻"; "/quran" -> "📖"; "/stats" -> "📈"; "/certificate" -> "🏅"
                "/benchmark" -> "⚡"; "/about" -> "ℹ️"; "/" -> "⌂"; else -> defaultIcon
            }
            else -> defaultIcon
        }
    }

    private fun refreshClockStyle() {
        clockLabel?.visibility = View.VISIBLE
        clockSecondsLabel?.visibility = View.VISIBLE
        analogClockView?.visibility = View.GONE
        clockLabel?.tag = "clock-script-primary"
        clockSecondsLabel?.tag = "clock-script-secondary"
        clockLabel?.typeface = getClockTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.BOLD) }
            ?: android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD)
        clockSecondsLabel?.typeface = getClockTypeface() ?: android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.NORMAL)
    }

    private fun showDayFontPicker() {
        val labels = arrayOf("Layla Thuluth — خط الثلث الحقيقي (افتراضي)", "Katibeh — نسخي بلمسات ثلث", "Aref Ruqaa — رقعة زخرفي", "Amiri — نسخي أنيق", "Noto Naskh Arabic", "Cairo — هندسي عصري")
        val keys = arrayOf("thuluth", "katibeh", "aref", "amiri", "naskh", "cairo")
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val selected = keys.indexOf(prefs.getString("day-font", "thuluth")).coerceAtLeast(0)
        val dialog = android.app.AlertDialog.Builder(this).setTitle(tr("اختر خط اليوم"))
            .setSingleChoiceItems(labels, selected) { d, which ->
                prefs.edit().putString("day-font", keys[which]).apply()
                cachedDayScriptTypeface = null
                applyTheme(activeThemeIndex)
                d.dismiss()
                Toast.makeText(this, tr("تم تطبيق خط اليوم"), Toast.LENGTH_SHORT).show()
            }.setNegativeButton(tr("إغلاق"), null).create()
        dialog.show(); styleDialog(dialog)
    }

    private fun showClockFontPicker() {
        val labels = arrayOf("Orbitron — Digital Display (افتراضي)", "Share Tech Mono — Digital", "Montserrat — Elegant", "Figtree — Modern", "Rubik — Rounded", "Inter — Clean")
        val keys = arrayOf("orbitron", "sharetech", "montserrat", "figtree", "rubik", "inter")
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val selected = keys.indexOf(prefs.getString("clock-font", "orbitron")).coerceAtLeast(0)
        val dialog = android.app.AlertDialog.Builder(this).setTitle(tr("اختر خط الساعة"))
            .setSingleChoiceItems(labels, selected) { d, which ->
                prefs.edit().putString("clock-font", keys[which]).apply()
                cachedClockTypeface = null
                refreshClockStyle()
                d.dismiss()
                Toast.makeText(this, tr("تم تطبيق خط الساعة"), Toast.LENGTH_SHORT).show()
            }.setNegativeButton(tr("إغلاق"), null).create()
        dialog.show(); styleDialog(dialog)
    }

    private fun showAppIconPicker() {
        val labels = arrayOf(tr("الهوية الرسمية"), tr("الأزرق الملكي"), tr("الزليج الجزائري"), tr("الزليج الذهبي"), tr("الزليج الزمردي"))
        val aliases = arrayOf("LauncherOfficial", "LauncherRoyal", "LauncherZellige", "LauncherZelligeGold", "LauncherZelligeEmerald")
        val selected = getSharedPreferences("dz-agent-app", 0).getInt("app-icon", 0).coerceIn(0, 4)
        val dialog = android.app.AlertDialog.Builder(this).setTitle(tr("أيقونة التطبيق"))
            .setSingleChoiceItems(labels, selected) { d, which ->
                try {
                    aliases.forEachIndexed { index, alias ->
                        packageManager.setComponentEnabledSetting(
                            android.content.ComponentName(this, "$packageName.$alias"),
                            if (index == which) PackageManager.COMPONENT_ENABLED_STATE_ENABLED else PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
                            PackageManager.DONT_KILL_APP
                        )
                    }
                    getSharedPreferences("dz-agent-app", 0).edit().putInt("app-icon", which).apply()
                    Toast.makeText(this, tr("تم تغيير الأيقونة. قد تحتاج إلى تحديث الشاشة الرئيسية."), Toast.LENGTH_LONG).show()
                } catch (_: Exception) {
                    Toast.makeText(this, tr("تعذّر تغيير الأيقونة على هذا المشغّل."), Toast.LENGTH_LONG).show()
                }
                d.dismiss()
            }.setNegativeButton(tr("إلغاء"), null).create()
        dialog.setOnShowListener { styleDialog(dialog) }
        dialog.show()
        styleDialog(dialog)
    }

    private fun showMediaSoundControl() {
        val prefs = getSharedPreferences("dz-agent-app", 0)
        val muted = prefs.getBoolean("mute-web-media", false)
        val dialog = android.app.AlertDialog.Builder(this)
            .setTitle(tr("صوت الوسائط"))
            .setMessage(tr("يمكنك كتم أو تشغيل صوت عناصر الفيديو والصوت داخل صفحات الموقع."))
            .setPositiveButton(tr(if (muted) "تشغيل الصوت" else "كتم الصوت")) { _, _ ->
                prefs.edit().putBoolean("mute-web-media", !muted).apply()
                applyMediaSoundSetting()
            }
            .setNegativeButton(tr("إلغاء"), null)
            .create()
        dialog.setOnShowListener { styleDialog(dialog) }
        dialog.show()
        styleDialog(dialog)
    }

    private fun applyMediaSoundSetting() {
        if (!::webView.isInitialized) return
        val muted = getSharedPreferences("dz-agent-app", 0).getBoolean("mute-web-media", false)
        val value = if (muted) "true" else "false"
        val script = """
            (function(){
              window.__dzAgentMediaMuted = $value;
              function apply(el){ try { el.muted = window.__dzAgentMediaMuted; } catch(e){} }
              document.querySelectorAll('audio,video').forEach(apply);
              if (!window.__dzAgentMediaObserver) {
                window.__dzAgentMediaObserver = new MutationObserver(function(records){
                  records.forEach(function(record){
                    record.addedNodes.forEach(function(node){
                      if (node.nodeType !== 1) return;
                      if (node.matches && node.matches('audio,video')) apply(node);
                      if (node.querySelectorAll) node.querySelectorAll('audio,video').forEach(apply);
                    });
                  });
                });
                window.__dzAgentMediaObserver.observe(document.documentElement,{childList:true,subtree:true});
              }
            })();
        """.trimIndent()
        webView.evaluateJavascript(script, null)
    }

    private fun showDownloads() {
        val dm = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        data class DownloadEntry(val id: Long, val label: String, val completed: Boolean)
        val entries = mutableListOf<DownloadEntry>()
        val cursor = dm.query(DownloadManager.Query())
        if (cursor != null) {
            val idCol = cursor.getColumnIndex(DownloadManager.COLUMN_ID)
            val titleCol = cursor.getColumnIndex(DownloadManager.COLUMN_TITLE)
            val statusCol = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS)
            val doneCol = cursor.getColumnIndex(DownloadManager.COLUMN_BYTES_DOWNLOADED_SO_FAR)
            val totalCol = cursor.getColumnIndex(DownloadManager.COLUMN_TOTAL_SIZE_BYTES)
            while (cursor.moveToNext()) {
                val id = cursor.getLong(idCol)
                val title = cursor.getString(titleCol) ?: tr("ملف بدون اسم")
                val status = cursor.getInt(statusCol)
                val done = if (doneCol >= 0) cursor.getLong(doneCol) else 0L
                val total = if (totalCol >= 0) cursor.getLong(totalCol) else -1L
                val state = when (status) {
                    DownloadManager.STATUS_SUCCESSFUL -> tr("مكتمل")
                    DownloadManager.STATUS_RUNNING -> if (total > 0) "${tr("جارٍ")} — ${((done * 100) / total).coerceIn(0, 100)}%" else tr("جارٍ التنزيل")
                    DownloadManager.STATUS_PENDING -> tr("بانتظار البدء")
                    DownloadManager.STATUS_PAUSED -> tr("متوقف مؤقتاً")
                    else -> tr("تعذّر التنزيل")
                }
                entries.add(DownloadEntry(id, "$title\n$state", status == DownloadManager.STATUS_SUCCESSFUL))
            }
            cursor.close()
        }
        if (entries.isEmpty()) {
            android.app.AlertDialog.Builder(this).setTitle(tr("التنزيلات"))
                .setMessage(tr("لا توجد تنزيلات حتى الآن."))
                .setPositiveButton(tr("حسناً"), null).show()
            return
        }
        val adapter = android.widget.ArrayAdapter(this, android.R.layout.simple_list_item_1, entries.map { it.label })
        android.app.AlertDialog.Builder(this).setTitle("${tr("التنزيلات")} — ${entries.size}")
            .setAdapter(adapter) { _, position ->
                val entry = entries[position]
                val actions = arrayOf("فتح الملف", "إعادة تسمية / حفظ باسم", "حذف الملف والتنزيل", "إغلاق").map { tr(it) }.toTypedArray()
                android.app.AlertDialog.Builder(this).setTitle(tr("إدارة التنزيل"))
                    .setItems(actions) { _, action ->
                        when (action) {
                            0 -> {
                                if (!entry.completed) {
                                    Toast.makeText(this, tr("الملف لم يكتمل تنزيله بعد"), Toast.LENGTH_SHORT).show()
                                } else {
                                    try {
                                        val uri = dm.getUriForDownloadedFile(entry.id)
                                        if (uri == null) throw IllegalStateException("Missing download URI")
                                        val mime = dm.getMimeTypeForDownloadedFile(entry.id) ?: "*/*"
                                        startActivity(Intent(Intent.ACTION_VIEW).apply {
                                            setDataAndType(uri, mime)
                                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                                        })
                                    } catch (_: Exception) {
                                        Toast.makeText(this, tr("لا يوجد تطبيق مناسب لفتح هذا الملف"), Toast.LENGTH_SHORT).show()
                                    }
                                }
                            }
                            1 -> {
                                if (!entry.completed) {
                                    Toast.makeText(this, tr("انتظر حتى يكتمل التنزيل قبل إعادة التسمية"), Toast.LENGTH_SHORT).show()
                                } else {
                                    val source = dm.getUriForDownloadedFile(entry.id)
                                    if (source == null) {
                                        Toast.makeText(this, tr("تعذّر الوصول إلى الملف"), Toast.LENGTH_SHORT).show()
                                    } else {
                                        pendingRenameDownloadId = entry.id
                                        pendingRenameSource = source
                                        pendingRenameMime = dm.getMimeTypeForDownloadedFile(entry.id) ?: "application/octet-stream"
                                        val titleCursor = dm.query(DownloadManager.Query().setFilterById(entry.id))
                                        val fileTitle = if (titleCursor != null && titleCursor.moveToFirst()) {
                                            titleCursor.getString(titleCursor.getColumnIndexOrThrow(DownloadManager.COLUMN_TITLE))
                                        } else "download"
                                        titleCursor?.close()
                                        val create = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                                            addCategory(Intent.CATEGORY_OPENABLE)
                                            type = pendingRenameMime
                                            putExtra(Intent.EXTRA_TITLE, fileTitle)
                                        }
                                        try {
                                            startActivityForResult(create, RENAME_DOWNLOAD_REQUEST)
                                        } catch (_: ActivityNotFoundException) {
                                            pendingRenameDownloadId = null
                                            pendingRenameSource = null
                                            Toast.makeText(this, tr("مدير الملفات غير متاح"), Toast.LENGTH_SHORT).show()
                                        }
                                    }
                                }
                            }
                            2 -> android.app.AlertDialog.Builder(this)
                                .setMessage(tr("سيُحذف الملف المنزّل نهائياً من سجل التنزيلات والجهاز. هل تريد المتابعة؟"))
                                .setPositiveButton(tr("حذف")) { _, _ -> dm.remove(entry.id); showDownloads() }
                                .setNegativeButton(tr("إلغاء"), null).show()
                        }
                    }.setNegativeButton(tr("رجوع")) { _, _ -> showDownloads() }.show()
            }.setNegativeButton(tr("إغلاق"), null).show()
    }

    private fun showAboutDeveloper() {
        val light = activeThemeIndex == 3
        val surface = intArrayOf(0xFF101E33.toInt(), 0xFF10352D.toInt(), 0xFF2B1D40.toInt(), 0xFFFFFFFF.toInt())[activeThemeIndex]
        val accent = intArrayOf(0xFFD7B56D.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())[activeThemeIndex]
        val foreground = if (light) 0xFF252B34.toInt() else AndroidColor.WHITE
        val box = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.CENTER
            setPadding(dp(22), dp(20), dp(22), dp(18))
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TL_BR,
                intArrayOf(surface, (surface and 0x00FFFFFF) or 0xEE000000.toInt())
            ).apply { cornerRadius = dp(22).toFloat(); setStroke(dp(1), accent) }
        }
        val avatarFallback = TextView(this).apply {
            text = "NI"; textSize = 26f; gravity = android.view.Gravity.CENTER
            typeface = android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD)
            setTextColor(AndroidColor.WHITE)
            background = android.graphics.drawable.GradientDrawable().apply {
                shape = android.graphics.drawable.GradientDrawable.OVAL
                setColor(0xFF1D5688.toInt()); setStroke(dp(3), accent)
            }
            elevation = dp(5).toFloat()
        }
        val avatarFrame = FrameLayout(this).apply {
            background = android.graphics.drawable.GradientDrawable().apply {
                shape = android.graphics.drawable.GradientDrawable.OVAL
                setColor(0xFF1D5688.toInt()); setStroke(dp(3), accent)
            }
            clipToOutline = true
            elevation = dp(5).toFloat()
            addView(avatarFallback, FrameLayout.LayoutParams(-1, -1))
        }
        val avatarImage = android.widget.ImageView(this).apply {
            scaleType = android.widget.ImageView.ScaleType.CENTER_CROP
            visibility = View.GONE
        }
        avatarFrame.addView(avatarImage, FrameLayout.LayoutParams(-1, -1))
        box.addView(avatarFrame, LinearLayout.LayoutParams(dp(92), dp(92)))
        loadDeveloperFacebookAvatar(avatarImage, avatarFallback)
        box.addView(TextView(this).apply {
            text = "نذير حوامرية"; textSize = 21f; gravity = android.view.Gravity.CENTER
            setTextColor(accent)
            typeface = getArabicTypeface()?.let { android.graphics.Typeface.create(it, android.graphics.Typeface.BOLD) } ?: android.graphics.Typeface.DEFAULT_BOLD
            setPadding(0, dp(14), 0, dp(4))
        })
        box.addView(TextView(this).apply {
            text = tr("المطوّر ومؤسس DZ AGENT") + "\nNADIR INFOGRAPH • الجزائر"
            gravity = android.view.Gravity.CENTER; textSize = 13f; setTextColor(foreground)
            setLineSpacing(dp(4).toFloat(), 1f)
        })
        box.addView(View(this).apply { setBackgroundColor((accent and 0x00FFFFFF) or 0x66000000) },
            LinearLayout.LayoutParams(dp(90), dp(1)).apply { topMargin = dp(16); bottomMargin = dp(14) })
        box.addView(TextView(this).apply {
            text = "ذكاء • معرفة • إبداع"; gravity = android.view.Gravity.CENTER
            textSize = 12f; setTextColor(foreground); alpha = .78f
        })
        val dialog = android.app.AlertDialog.Builder(this).setTitle(tr("حول DZ AGENT")).setView(box)
            .setPositiveButton(tr("صفحة المطوّر على Facebook")) { _, _ -> openFacebookPage() }
            .setNegativeButton(tr("إغلاق"), null).create()
        dialog.setOnShowListener { styleDialog(dialog) }
        dialog.show()
        styleDialog(dialog)
    }

    private fun loadDeveloperFacebookAvatar(
        imageView: android.widget.ImageView,
        fallbackView: TextView
    ) {
        // Public profile-picture redirect; if Facebook blocks anonymous access, keep the initials.
        Thread {
            try {
                val connection = java.net.URL("https://www.facebook.com/nadir.infograph.2025/picture?type=large")
                    .openConnection() as java.net.HttpURLConnection
                connection.instanceFollowRedirects = true
                connection.connectTimeout = 9000
                connection.readTimeout = 9000
                connection.setRequestProperty("User-Agent", "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36")
                connection.setRequestProperty("Accept", "image/avif,image/webp,image/apng,image/*,*/*;q=0.8")
                connection.connect()
                val bitmap = connection.inputStream.use { android.graphics.BitmapFactory.decodeStream(it) }
                connection.disconnect()
                if (bitmap != null) dashboardHandler.post {
                    imageView.setImageBitmap(bitmap)
                    imageView.visibility = View.VISIBLE
                    fallbackView.visibility = View.GONE
                }
            } catch (_: Exception) {
                // Preserve the designed NI avatar when the profile is private or Facebook blocks hotlinking.
            }
        }.start()
    }

    private fun getLatinFontBase64(): String? {
        cachedLatinFontBase64?.let { return it }
        val key = getSharedPreferences("dz-agent-app", 0).getString("latin-font", "figtree") ?: "figtree"
        val asset = when (key) {
            "figtree" -> "Figtree-Variable.ttf"
            "rubik" -> "Rubik-Variable.ttf"
            "montserrat" -> "Montserrat-Variable.ttf"
            else -> "Inter-Variable.ttf"
        }
        return try {
            assets.open(asset).use { input ->
                android.util.Base64.encodeToString(input.readBytes(), android.util.Base64.NO_WRAP)
                    .also { cachedLatinFontBase64 = it }
            }
        } catch (_: Exception) { null }
    }

    private fun applyAgentAndroidStyle() {
        val arabicFace = getArabicFontBase64()?.let { encoded ->
            "@font-face{font-family:'DZ Arabic';src:url(data:font/ttf;base64,$encoded) format('truetype');font-style:normal;font-weight:100 900;font-display:swap}"
        }.orEmpty()
        val latinFace = getLatinFontBase64()?.let { encoded ->
            "@font-face{font-family:'DZ Latin';src:url(data:font/ttf;base64,$encoded) format('truetype');font-style:normal;font-weight:100 900;font-display:swap}"
        }.orEmpty()
        val embeddedFont = arabicFace + latinFace
        val css = embeddedFont + """
            html,body,#root{width:100%!important;height:100dvh!important;min-height:100dvh!important;max-height:100dvh!important;margin:0!important;overflow:hidden!important}
            .dza-layout{display:flex!important;flex-direction:row!important;width:100%!important;height:100dvh!important;min-height:100dvh!important;max-height:100dvh!important;overflow:hidden!important;background:#0b1220!important;color:#edf2fa!important}
            .dza-layout,.dza-layout *:not(svg):not(path){font-family:'DZ Latin','DZ Arabic','Noto Naskh Arabic',sans-serif!important}
            .dza-sidebar{flex:0 0 auto!important}
            .dza-main{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;width:100%!important;min-width:0!important;height:100%!important;min-height:0!important;overflow:hidden!important;background:#0b1220!important}
            .dz-agent-header{display:none!important}
            .dz-agent-body{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;width:100%!important;min-height:0!important;height:100%!important;overflow:hidden!important;padding:0!important}
            .dz-agent-body>.dz-chatbox{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;width:100%!important;min-height:0!important;height:100%!important;overflow:hidden!important}
            .dz-chatbox{display:flex!important;flex:1 1 auto!important;flex-direction:column!important;min-height:0!important;overflow:hidden!important}
            .dz-messages,.dz-welcome{flex:1 1 auto!important;min-height:0!important;overflow-y:auto!important}
            .dz-input-area{display:flex!important;flex:0 0 auto!important;flex-shrink:0!important;position:relative!important;bottom:auto!important;z-index:20!important;visibility:visible!important;opacity:1!important;transform:none!important;width:100%!important;box-sizing:border-box!important;padding:10px 12px max(12px,env(safe-area-inset-bottom))!important;background:rgba(15,23,42,.98)!important;border-top:1px solid rgba(215,181,109,.28)!important}
            .dz-input-container{display:flex!important;visibility:visible!important;opacity:1!important;min-height:54px!important}
            .dz-chat-input{display:block!important;visibility:visible!important;opacity:1!important;min-height:28px!important;max-height:120px!important;color:#f1f5f9!important}
            .dz-input-actions,.dz-send-btn{display:flex!important;visibility:visible!important;opacity:1!important}
            .dz-send-btn{min-width:44px!important;min-height:44px!important}
            .dza-sidebar{position:fixed!important;top:0!important;right:0!important;left:auto!important;bottom:0!important;width:min(86vw,340px)!important;max-width:calc(100vw - 28px)!important;height:100%!important;z-index:10001!important;border-radius:18px 0 0 18px!important;transform:translateX(110%)!important;transition:transform .22s ease!important;box-shadow:-16px 0 42px rgba(0,0,0,.38)!important;background:#111c2d!important}
            .dza-sidebar.dza-sidebar--open{transform:translateX(0)!important}
            .dza-overlay{position:fixed!important;inset:0!important;z-index:10000!important;background:rgba(0,0,0,.58)!important}
            .dza-layout button{-webkit-tap-highlight-color:transparent}
        """.trimIndent()
        val quotedCss = org.json.JSONObject.quote(css)
        val script = """
            (function() {
              var style = document.getElementById('dz-android-agent-style');
              if (!style) {
                style = document.createElement('style');
                style.id = 'dz-android-agent-style';
                document.head.appendChild(style);
              }
              style.textContent = $quotedCss;
            })();
        """.trimIndent()
        webView.evaluateJavascript(script, null)
    }
    private fun showOffline() {
        lastMainFrameError = true
        offlinePanel.visibility = View.VISIBLE
    }

    private fun isOnline(): Boolean {
        val cm = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = cm.activeNetwork ?: return false
        val capabilities = cm.getNetworkCapabilities(network) ?: return false
        return capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
            capabilities.hasCapability(NetworkCapabilities.NET_CAPABILITY_VALIDATED)
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    private fun createMediaMiniPlayer() {
        val panel = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
            setPadding(dp(12), dp(5), dp(10), dp(5))
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xF018263B.toInt())
                cornerRadius = dp(14).toFloat()
                setStroke(dp(1), 0x66D7B56D)
            }
            visibility = View.GONE
            elevation = dp(8).toFloat()
            tag = "dz-native-media-mini-player"
        }
        val title = TextView(this).apply {
            text = "لا يوجد تشغيل"
            textSize = 12f
            maxLines = 1
            ellipsize = android.text.TextUtils.TruncateAt.END
            setTextColor(AndroidColor.WHITE)
        }
        mediaTitleLabel = title
        panel.addView(title, LinearLayout.LayoutParams(0, dp(40), 1f))
        val play = TextView(this).apply {
            text = "Ⅱ"
            textSize = 21f
            gravity = android.view.Gravity.CENTER
            setTextColor(0xFFD7B56D.toInt())
            contentDescription = "إيقاف مؤقت أو استئناف"
            setOnClickListener {
                if (mediaMode == "web") {
                    val command = if (tag == "playing") "pause" else "play"
                    webView.evaluateJavascript("window.__dzNativeMediaCommand && window.__dzNativeMediaCommand('$command')", null)
                } else {
                    val action = if (tag == "playing") DZMediaSessionService.ACTION_PAUSE else DZMediaSessionService.ACTION_RESUME
                    startService(Intent(this@ComposeActivity, DZMediaSessionService::class.java).setAction(action))
                }
            }
        }
        mediaPlayButton = play
        val seekBack = TextView(this).apply {
            text = "↶15"
            textSize = 11f
            gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE)
            contentDescription = "الرجوع 15 ثانية"
            setOnClickListener {
                if (mediaMode == "web") webView.evaluateJavascript("window.__dzNativeMediaCommand && window.__dzNativeMediaCommand('seekback')", null)
                else startService(Intent(this@ComposeActivity, DZMediaSessionService::class.java).setAction(DZMediaSessionService.ACTION_SEEK_BACK))
            }
        }
        val seekForward = TextView(this).apply {
            text = "15↷"
            textSize = 11f
            gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE)
            contentDescription = "التقديم 15 ثانية"
            setOnClickListener {
                if (mediaMode == "web") webView.evaluateJavascript("window.__dzNativeMediaCommand && window.__dzNativeMediaCommand('seekforward')", null)
                else startService(Intent(this@ComposeActivity, DZMediaSessionService::class.java).setAction(DZMediaSessionService.ACTION_SEEK_FORWARD))
            }
        }
        panel.addView(seekBack, LinearLayout.LayoutParams(dp(38), dp(42)))
        panel.addView(play, LinearLayout.LayoutParams(dp(42), dp(42)))
        panel.addView(seekForward, LinearLayout.LayoutParams(dp(38), dp(42)))
        val close = TextView(this).apply {
            text = "×"
            textSize = 25f
            gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE)
            contentDescription = "إغلاق المشغل وإيقاف الصوت"
            setOnClickListener {
                nativeAudioActive = false
                webView.evaluateJavascript("window.__dzNativeMediaRelease && window.__dzNativeMediaRelease()", null)
                startService(Intent(this@ComposeActivity, DZMediaSessionService::class.java).setAction(DZMediaSessionService.ACTION_STOP))
                mediaMode = "native"
                panel.visibility = View.GONE
            }
        }
        panel.addView(close, LinearLayout.LayoutParams(dp(38), dp(42)))
        mediaMiniPlayer = panel
        shell.addView(panel, LinearLayout.LayoutParams(-1, dp(54)))
        shell.removeView(bottomBar)
        shell.addView(bottomBar, LinearLayout.LayoutParams(-1, dp(64)))
        val filter = android.content.IntentFilter(DZMediaSessionService.ACTION_STATE)
        val receiver = object : android.content.BroadcastReceiver() {
            override fun onReceive(context: Context?, intent: Intent?) {
                val titleValue = intent?.getStringExtra(DZMediaSessionService.EXTRA_TITLE).orEmpty()
                val playing = intent?.getBooleanExtra(DZMediaSessionService.EXTRA_PLAYING, false) == true
                panel.visibility = if (titleValue.isBlank()) View.GONE else View.VISIBLE
                if (titleValue.isBlank()) nativeAudioActive = false
                title.text = titleValue
                play.tag = if (playing) "playing" else "paused"
                play.text = if (playing) "Ⅱ" else "▶"
                // Keep the page's muted HTMLAudioElement in the same state as the
                // native session so its own queue and station UI remain synchronized.
                if (mediaMode == "native" && titleValue.isNotBlank()) {
                    val command = if (playing) "play" else "pause"
                    webView.evaluateJavascript("window.__dzNativeMediaCommand && window.__dzNativeMediaCommand('$command')", null)
                }
            }
        }
        mediaReceiver = receiver
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED)
        else @Suppress("DEPRECATION") registerReceiver(receiver, filter)
    }

    private fun installMediaHooks(view: WebView) {
        val script = """
            (function(){
              if(window.__dzNativeMediaHooked) return;
              window.__dzNativeMediaHooked=true;
              function rememberStreamUrl(value){
                try{
                  var u=new URL(String(value||''),location.href);
                  if(/\.m3u8(?:$|\?)/i.test(u.href)||/\/api\/(radio\/stream|dz-tube\/audio-(stream|proxy))/i.test(u.pathname)){
                    window.__dzNativeStreamCandidate=u.href;
                    window.__dzNativeStreamCandidateAt=Date.now();
                  }
                }catch(e){}
              }
              try{
                var nativeFetch=window.fetch;
                if(nativeFetch&&!nativeFetch.__dzNativeWrapped){
                  var wrappedFetch=function(input,init){rememberStreamUrl(typeof input==='string'?input:(input&&input.url));return nativeFetch.apply(this,arguments);};
                  wrappedFetch.__dzNativeWrapped=true;window.fetch=wrappedFetch;
                }
                var xhrOpen=XMLHttpRequest.prototype.open;
                if(xhrOpen&&!XMLHttpRequest.prototype.__dzNativeWrapped){
                  XMLHttpRequest.prototype.open=function(method,url){rememberStreamUrl(url);return xhrOpen.apply(this,arguments);};
                  XMLHttpRequest.prototype.__dzNativeWrapped=true;
                }
              }catch(e){}
              function setNativeChrome(active){
                var id='dz-native-media-page-controls';
                var style=document.getElementById(id);
                if(active){
                  if(!style){style=document.createElement('style');style.id=id;style.textContent='.mini-player,.rmp-bar{display:none!important;visibility:hidden!important;pointer-events:none!important;}';(document.head||document.documentElement).appendChild(style);}
                } else if(style){style.remove();}
              }
              window.__dzNativeMediaSetOwned=function(active){setNativeChrome(!!active);};
              // YouTube owns its own in-page controls. Never create the native
              // mini-player or hide page controls for iframe/video state changes.
              // Direct audio is transferred separately through onAudioPlay().
              function notify(state,kind,title){
                if(kind==='youtube'||kind==='video')return;
                try { if(window.DZMedia) window.DZMedia.onWebMediaState(state,kind,title||document.title||'DZ AGENT'); } catch(e){}
              }
              function transferAudio(el){
                if(!el||el.tagName!=='AUDIO'||!window.DZMedia)return;
                var src=el.currentSrc||el.src||(el.querySelector('source')||{}).src||'';
                if(!src||/^blob:/i.test(src)){
                  src=(window.__dzNativeStreamCandidateAt&&Date.now()-window.__dzNativeStreamCandidateAt<20000)?window.__dzNativeStreamCandidate:'';
                }
                if(!src)return;
                try{src=new URL(src,location.href).href;}catch(e){}
                if(!/^https:\/\//i.test(src))return;
                if(!el.__dzNativeEventBridge){
                  el.__dzNativeEventBridge=true;
                  el.addEventListener('pause',function(){if(el.__dzNativeTransferred&&!window.__dzNativeReleasing){try{window.DZMedia.onAudioPause();}catch(e){}}},{passive:true});
                  el.addEventListener('play',function(){if(el.__dzNativeTransferred&&!window.__dzNativeReleasing){try{window.DZMedia.onAudioResume();}catch(e){}}},{passive:true});
                }
                if(el.__dzNativeTransferred&&el.__dzNativeUrl===src)return;
                el.__dzNativeTransferred=true;
                el.__dzNativeUrl=src;
                if(typeof el.__dzPreviousMuted==='undefined')el.__dzPreviousMuted=el.muted;
                el.muted=true;
                window.__dzNativeActiveAudio=el;
                var title=el.dataset.dzMediaTitle||el.getAttribute('aria-label')||el.getAttribute('title')||
                  (document.querySelector('.rmp-name')||document.querySelector('.dzr-np-name')||document.querySelector('.mini-player-title')||{}).textContent||
                  document.title||'DZ AGENT';
                var source=el.dataset.dzMediaSource||((document.querySelector('.rmp-name')||document.querySelector('.dzr-np-name'))?'DZ RADIO':document.querySelector('.mini-player-title')?'DZ TUBE':location.hostname);
                try{window.DZMedia.onAudioPlay(src,title,source);}catch(e){}
                setNativeChrome(true);
              }
              window.__dzNativeMediaCommand=function(command){
                var audio=window.__dzNativeActiveAudio;
                if(audio){
                  try{
                    if(command==='pause')audio.pause();
                    else if(command==='play'){var p=audio.play();if(p&&p.catch)p.catch(function(){});}
                    else if(command==='seekback')audio.currentTime=Math.max(0,(audio.currentTime||0)-15);
                    else if(command==='seekforward')audio.currentTime=(audio.currentTime||0)+15;
                  }catch(e){}
                  return;
                }
                Array.prototype.forEach.call(document.querySelectorAll('audio,video'),function(el){
                  try{
                    if(command==='pause')el.pause();
                    else if(command==='play'){var p=el.play();if(p&&p.catch)p.catch(function(){});}
                    else if(command==='seekback')el.currentTime=Math.max(0,(el.currentTime||0)-15);
                    else if(command==='seekforward')el.currentTime=(el.currentTime||0)+15;
                  }catch(e){}
                });
                Array.prototype.forEach.call(document.querySelectorAll('iframe'),function(frame){
                  try{
                    var u=frame.src||'';
                    if(/youtube(-nocookie)?\.com\/embed\//i.test(u)){
                      var func=command==='pause'?'pauseVideo':command==='play'?'playVideo':command==='seekback'?'seekTo':'seekTo';
                      var args=(command==='seekback'||command==='seekforward')?[Math.max(0,((window.__dzYoutubeTime||0)+(command==='seekback'?-15:15))),true]:[];
                      frame.contentWindow.postMessage(JSON.stringify({event:'command',func:func,args:args}),'*');
                    }
                  }catch(e){}
                });
              };
              window.__dzNativeMediaRelease=function(){
                window.__dzNativeReleasing=true;
                var audio=window.__dzNativeActiveAudio;
                if(audio){
                  try{audio.pause();audio.muted=!!audio.__dzPreviousMuted;audio.__dzNativeTransferred=false;}catch(e){}
                }else{
                  try{window.__dzNativeMediaCommand('pause');}catch(e){}
                }
                window.__dzNativeActiveAudio=null;
                setNativeChrome(false);
                setTimeout(function(){window.__dzNativeReleasing=false;},600);
              };
              // Audio() elements created by RadioPlayerContext and DZ Tube are detached
              // from the DOM, so MutationObserver alone cannot discover them. Hook the
              // media play method as well as regular DOM insertion.
              try{
                var proto=window.HTMLMediaElement&&HTMLMediaElement.prototype;
                if(proto&&proto.play&&!proto.__dzNativeWrapped){
                  var originalPlay=proto.play;
                  proto.play=function(){
                    if(this.tagName==='AUDIO')transferAudio(this);
                    return originalPlay.apply(this,arguments);
                  };
                  proto.__dzNativeWrapped=true;
                }
              }catch(e){}
              function bind(el){
                if(el.__dzBound)return;el.__dzBound=true;
                var kind=el.tagName==='AUDIO'?'audio':'video';
                el.addEventListener('play',function(){
                  var title=el.dataset.dzMediaTitle||el.getAttribute('aria-label')||el.getAttribute('title')||document.title||'DZ AGENT';
                  if(kind==='audio'){
                    if(el.__dzNativeTransferred){
                      if(!window.__dzNativeReleasing){try{if(window.DZMedia)window.DZMedia.onAudioResume();}catch(e){}}
                    }else transferAudio(el);
                    return;
                  }
                  notify('play',kind,title);
                },{passive:true});
                el.addEventListener('pause',function(){
                  if(el.__dzNativeTransferred){
                    if(!window.__dzNativeReleasing){try{if(window.DZMedia)window.DZMedia.onAudioPause();}catch(e){}}
                  }else notify('pause',kind,document.title||'DZ AGENT');
                },{passive:true});
                el.addEventListener('ended',function(){
                  if(!el.__dzNativeTransferred)notify('ended',kind,document.title||'DZ AGENT');
                },{passive:true});
              }
              function bindYoutube(frame){
                if(!frame||frame.__dzYoutubeBridge)return;
                var raw=frame.getAttribute('src')||'';
                var u;try{u=new URL(raw,location.href);}catch(e){return;}
                if(!/(^|\.)youtube(-nocookie)?\.com$/i.test(u.hostname)||!/^\/embed\//.test(u.pathname))return;
                frame.__dzYoutubeBridge=true;
                frame.addEventListener('load',function(){
                  try{frame.contentWindow.postMessage(JSON.stringify({event:'command',func:'addEventListener',args:['onStateChange']}),'*');}catch(e){}
                });
                if(!/[?&]enablejsapi=1(?:&|$)/.test(u.search)){
                  u.search+=(u.search?'&':'?')+'enablejsapi=1&origin='+encodeURIComponent(location.origin);
                  frame.setAttribute('src',u.toString());
                }
              }
              function scan(node){
                if(!node||node.nodeType!==1)return;
                if(node.matches&&node.matches('audio,video'))bind(node);
                if(node.matches&&node.matches('iframe'))bindYoutube(node);
                if(node.querySelectorAll){Array.prototype.forEach.call(node.querySelectorAll('audio,video'),bind);Array.prototype.forEach.call(node.querySelectorAll('iframe'),bindYoutube);}
              }
              Array.prototype.forEach.call(document.querySelectorAll('audio,video'),bind);
              Array.prototype.forEach.call(document.querySelectorAll('iframe'),bindYoutube);
              new MutationObserver(function(ms){Array.prototype.forEach.call(ms,function(m){Array.prototype.forEach.call(m.addedNodes,scan);});})
                .observe(document.documentElement,{childList:true,subtree:true});
              window.addEventListener('message',function(event){
                if(!/youtube(-nocookie)?\.com$/.test((function(){try{return new URL(event.origin).hostname;}catch(e){return '';}})()))return;
                var data=event.data;try{if(typeof data==='string')data=JSON.parse(data);}catch(e){return;}
                var state=data&&data.info?(typeof data.info.playerState==='number'?data.info.playerState:data.info):null;
                if(state===1)notify('play','youtube',document.title||'YouTube');
                else if(state===2||state===0)notify(state===0?'ended':'pause','youtube',document.title||'YouTube');
              });
            })();
        """.trimIndent()
        view.evaluateJavascript(script, null)
    }

    private inner class DZMediaBridge {
        @android.webkit.JavascriptInterface
        fun onWebMediaState(state: String, kind: String, title: String) {
            // YouTube/video remains fully owned by the embedded player. Media3
            // notifications are reserved for native audio and radio streams.
            if (kind == "youtube" || kind == "video") return
            if (state !in setOf("play", "pause", "ended")) return
            runOnUiThread {
                // A muted YouTube iframe may remain visible while its audio is
                // already owned by native Media3. Do not let that iframe steal
                // ownership or redirect the app's controls away from the stream.
                if (nativeAudioActive) return@runOnUiThread
                mediaMode = "web"
                val visibleTitle = if (kind == "youtube") "YouTube • $title" else title
                sendBroadcast(Intent(DZMediaSessionService.ACTION_STATE).setPackage(packageName)
                    .putExtra(DZMediaSessionService.EXTRA_TITLE, if (state == "ended") "" else visibleTitle.take(160))
                    .putExtra(DZMediaSessionService.EXTRA_PLAYING, state == "play"))
            }
        }

        @android.webkit.JavascriptInterface
        fun onAudioPause() {
            runOnUiThread {
                startService(Intent(this@ComposeActivity, DZMediaSessionService::class.java).setAction(DZMediaSessionService.ACTION_PAUSE))
            }
        }

        @android.webkit.JavascriptInterface
        fun onAudioResume() {
            runOnUiThread {
                startService(Intent(this@ComposeActivity, DZMediaSessionService::class.java).setAction(DZMediaSessionService.ACTION_RESUME))
            }
        }

        @android.webkit.JavascriptInterface
        fun onAudioPlay(url: String, title: String, source: String) {
            if (!url.startsWith("https://") || url.length > 4096) return
            runOnUiThread {
                mediaMode = "native"
                nativeAudioActive = true
                val intent = Intent(this@ComposeActivity, DZMediaSessionService::class.java)
                    .setAction(DZMediaSessionService.ACTION_PLAY)
                    .putExtra(DZMediaSessionService.EXTRA_URL, url)
                    .putExtra(DZMediaSessionService.EXTRA_TITLE, title.take(160))
                    .putExtra(DZMediaSessionService.EXTRA_SOURCE, source.take(100))
                try {
                    if (Build.VERSION.SDK_INT >= 26) startForegroundService(intent) else startService(intent)
                } catch (_: Exception) {
                    Toast.makeText(this@ComposeActivity, "تعذّر بدء التشغيل في الخلفية", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    private inner class AgentWebViewClient : WebViewClient() {
        override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
            val uri = request.url
            val scheme = uri.scheme?.lowercase()
            if (scheme == "http" || scheme == "https" || scheme == "about" || scheme == "blob" || scheme == "data") return false
            return openExternal(uri)
        }

        @Deprecated("Deprecated in Java")
        override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean {
            val uri = Uri.parse(url)
            val scheme = uri.scheme?.lowercase()
            if (scheme == "http" || scheme == "https" || scheme == "about" || scheme == "blob" || scheme == "data") return false
            return openExternal(uri)
        }

        override fun doUpdateVisitedHistory(view: WebView, url: String, isReload: Boolean) {
            super.doUpdateVisitedHistory(view, url, isReload)
            syncNativeRoute(Uri.parse(url))
        }

        override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
            loading.visibility = View.VISIBLE
            loadingOverlay.visibility = View.VISIBLE
            loadingOverlay.alpha = 0f
            loadingOverlay.animate().alpha(1f).setDuration(180).start()
            offlinePanel.visibility = View.GONE
        }

        override fun onPageFinished(view: WebView, url: String) {
            loading.visibility = View.GONE
            loadingOverlay.animate().alpha(0f).setDuration(140).withEndAction {
                loadingOverlay.visibility = View.GONE
            }.start()
            lastMainFrameError = false
            offlinePanel.visibility = View.GONE
            CookieManager.getInstance().flush()
            val uri = Uri.parse(url)
            if (uri.host == "dzagent.app") {
                installMediaHooks(view)
                syncNativeRoute(uri)
                applyAndroidWebStyle()
                applyMediaSoundSetting()
                if ((uri.path ?: currentRoute) == "/dz-agent") applyAgentAndroidStyle()
            }
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) {
                loading.visibility = View.GONE
                loadingOverlay.animate().cancel()
                loadingOverlay.visibility = View.GONE
                showOffline()
            }
        }
    }

    private inner class AgentChromeClient : WebChromeClient() {
        override fun onProgressChanged(view: WebView, newProgress: Int) {
            loading.progress = newProgress
            loading.visibility = if (newProgress >= 100) View.GONE else View.VISIBLE
        }

        override fun onGeolocationPermissionsShowPrompt(origin: String, callback: GeolocationPermissions.Callback) {
            val host = Uri.parse(origin).host.orEmpty().lowercase()
            if (host != "dzagent.app" && !host.endsWith(".dzagent.app")) {
                callback.invoke(origin, false, false)
                return
            }
            val fine = ContextCompat.checkSelfPermission(this@ComposeActivity, Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
            val coarse = ContextCompat.checkSelfPermission(this@ComposeActivity, Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED
            if (fine || coarse) {
                callback.invoke(origin, true, false)
            } else {
                pendingGeoOrigin = origin
                pendingGeoCallback = callback
                requestPermissions(arrayOf(Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION), GEO_REQUEST)
            }
        }

        override fun onPermissionRequest(request: PermissionRequest) {
            runOnUiThread {
                val host = Uri.parse(request.origin.toString()).host.orEmpty().lowercase()
                if (host != "dzagent.app" && !host.endsWith(".dzagent.app")) {
                    request.deny()
                    return@runOnUiThread
                }
                val allowedResources = request.resources.filter { resource ->
                    resource == PermissionRequest.RESOURCE_VIDEO_CAPTURE ||
                        resource == PermissionRequest.RESOURCE_AUDIO_CAPTURE
                }.toTypedArray()
                if (allowedResources.isEmpty() || allowedResources.size != request.resources.size) {
                    request.deny()
                    return@runOnUiThread
                }
                val needed = mutableListOf<String>()
                if (allowedResources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE) &&
                    ContextCompat.checkSelfPermission(this@ComposeActivity, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                    needed.add(Manifest.permission.CAMERA)
                }
                if (allowedResources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE) &&
                    ContextCompat.checkSelfPermission(this@ComposeActivity, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    needed.add(Manifest.permission.RECORD_AUDIO)
                }
                if (needed.isEmpty()) {
                    request.grant(allowedResources)
                } else {
                    pendingWebPermission = request
                    requestPermissions(needed.toTypedArray(), MEDIA_REQUEST)
                }
            }
        }

        override fun onShowFileChooser(
            webView: WebView,
            callback: android.webkit.ValueCallback<Array<Uri>>,
            params: FileChooserParams
        ): Boolean {
            fileChooserCallback?.onReceiveValue(null)
            fileChooserCallback = callback
            val intent = params.createIntent().apply {
                addCategory(Intent.CATEGORY_OPENABLE)
            }
            return try {
                startActivityForResult(Intent.createChooser(intent, tr("اختيار ملف")), FILE_CHOOSER_REQUEST)
                true
            } catch (_: ActivityNotFoundException) {
                fileChooserCallback?.onReceiveValue(null)
                fileChooserCallback = null
                false
            }
        }

        override fun onShowCustomView(view: View, callback: CustomViewCallback) {
            if (customView != null) {
                callback.onCustomViewHidden()
                return
            }
            customView = view
            customViewCallback = callback
            webView.visibility = View.GONE
            loading.visibility = View.GONE
            root.setPadding(0, 0, 0, 0)
            root.addView(view, FrameLayout.LayoutParams(-1, -1))
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_FULLSCREEN or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION or
                    View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                )
        }

        override fun onHideCustomView() {
            customView?.let { root.removeView(it) }
            customView = null
            customViewCallback?.onCustomViewHidden()
            customViewCallback = null
            webView.visibility = View.VISIBLE
            window.decorView.systemUiVisibility = 0
            ViewCompat.requestApplyInsets(root)
        }
    }

    private fun createSplashOverlay(): FrameLayout {
        val splashBases = intArrayOf(0xFF071426.toInt(), 0xFF08251F.toInt(), 0xFF1B1230.toInt(), 0xFFF4F1EA.toInt())
        val splashAccents = intArrayOf(0xFFD9B66F.toInt(), 0xFF69D6B2.toInt(), 0xFFC6A0FF.toInt(), 0xFF8B6330.toInt())
        val themeIndex = activeThemeIndex.coerceIn(0, 3)
        val gold = splashAccents[themeIndex]
        val splashEnd = intArrayOf(0xFF030A13.toInt(), 0xFF051712.toInt(), 0xFF100A1C.toInt(), 0xFFE5D8C3.toInt())[themeIndex]
        val overlay = FrameLayout(this).apply {
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TL_BR,
                intArrayOf(splashBases[themeIndex], splashEnd)
            )
            isClickable = true
            isFocusable = true
        }
        val ornament = object : View(this) {
            private val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
                style = android.graphics.Paint.Style.STROKE
                strokeWidth = dp(1).toFloat()
                color = (gold and 0x00FFFFFF) or 0x28000000
            }
            override fun onDraw(canvas: android.graphics.Canvas) {
                super.onDraw(canvas)
                val step = dp(78).toFloat()
                var y = -step
                while (y < height + step) {
                    var x = -step
                    while (x < width + step) {
                        canvas.save()
                        canvas.translate(x, y)
                        val d = dp(19).toFloat()
                        val path = android.graphics.Path().apply {
                            moveTo(0f, -d); lineTo(d, 0f); lineTo(0f, d); lineTo(-d, 0f); close()
                            moveTo(0f, -d * 0.58f); lineTo(d * 0.58f, 0f); lineTo(0f, d * 0.58f); lineTo(-d * 0.58f, 0f); close()
                        }
                        canvas.drawPath(path, paint)
                        canvas.drawCircle(0f, 0f, d * 1.45f, paint)
                        canvas.restore()
                        x += step
                    }
                    y += step
                }
                paint.alpha = 72
                val inset = dp(17).toFloat()
                canvas.drawRoundRect(inset, inset, width - inset, height - inset, dp(18).toFloat(), dp(18).toFloat(), paint)
                val corner = dp(30).toFloat()
                val edge = dp(24).toFloat()
                val corners = arrayOf(
                    floatArrayOf(edge, edge, 1f, 1f),
                    floatArrayOf(width - edge, edge, -1f, 1f),
                    floatArrayOf(edge, height - edge, 1f, -1f),
                    floatArrayOf(width - edge, height - edge, -1f, -1f)
                )
                corners.forEach { p ->
                    canvas.drawLine(p[0], p[1], p[0] + corner * p[2], p[1], paint)
                    canvas.drawLine(p[0], p[1], p[0], p[1] + corner * p[3], paint)
                }
            }
        }
        overlay.addView(ornament, FrameLayout.LayoutParams(-1, -1))

        val content = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.CENTER
            setPadding(dp(28), dp(24), dp(28), dp(24))
        }
        val logoFrame = FrameLayout(this)
        val ring = View(this).apply {
            background = android.graphics.drawable.GradientDrawable().apply {
                shape = android.graphics.drawable.GradientDrawable.OVAL
                setColor(AndroidColor.TRANSPARENT)
                setStroke(dp(2), gold)
            }
            alpha = 0.78f
        }
        splashRing = ring
        logoFrame.addView(ring, FrameLayout.LayoutParams(dp(138), dp(138), android.view.Gravity.CENTER))
        val logo = android.widget.ImageView(this).apply {
            setImageResource(R.mipmap.ic_launcher)
            // Clip the square launcher artwork to a true circle so it sits cleanly inside the splash ring.
            background = android.graphics.drawable.GradientDrawable().apply {
                shape = android.graphics.drawable.GradientDrawable.OVAL
                setColor(if (themeIndex == 3) 0xFFF5F0E8.toInt() else 0xFF101B2B.toInt())
                setStroke(dp(2), gold)
            }
            clipToOutline = true
            scaleType = android.widget.ImageView.ScaleType.CENTER_CROP
            contentDescription = "DZ AGENT"
            elevation = dp(12).toFloat()
            setPadding(dp(2), dp(2), dp(2), dp(2))
        }
        splashLogo = logo
        logoFrame.addView(logo, FrameLayout.LayoutParams(dp(112), dp(112), android.view.Gravity.CENTER))
        content.addView(logoFrame, LinearLayout.LayoutParams(dp(152), dp(152)).apply { bottomMargin = dp(25) })

        val title = TextView(this).apply {
            text = "DZ AGENT"
            textSize = 27f
            letterSpacing = 0.16f
            gravity = android.view.Gravity.CENTER
            typeface = android.graphics.Typeface.create("serif", android.graphics.Typeface.BOLD)
            setTextColor(0xFFF0D18B.toInt())
        }
        splashTitle = title
        content.addView(title, LinearLayout.LayoutParams(-2, -2))

        val subtitle = TextView(this).apply {
            text = "منصتك الذكية الجزائرية"
            textSize = 15f
            gravity = android.view.Gravity.CENTER
            typeface = android.graphics.Typeface.create("serif", android.graphics.Typeface.NORMAL)
            setTextColor(0xFFD6DFEB.toInt())
            letterSpacing = 0.025f
        }
        splashSubtitle = subtitle
        content.addView(subtitle, LinearLayout.LayoutParams(-2, -2).apply { topMargin = dp(10) })

        val divider = View(this).apply {
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0x99D9B66F.toInt())
                cornerRadius = dp(2).toFloat()
            }
        }
        content.addView(divider, LinearLayout.LayoutParams(dp(72), dp(2)).apply { topMargin = dp(24) })
        content.addView(TextView(this).apply {
            text = "ذكاء • معرفة • إبداع"
            textSize = 11f
            gravity = android.view.Gravity.CENTER
            setTextColor(0xFFAABBD0.toInt())
            letterSpacing = 0.12f
        }, LinearLayout.LayoutParams(-2, -2).apply { topMargin = dp(13) })
        overlay.addView(content, FrameLayout.LayoutParams(-1, -2, android.view.Gravity.CENTER))

        overlay.addView(TextView(this).apply {
            text = "WELCOME TO DZ AGENT"
            textSize = 9f
            letterSpacing = 0.22f
            gravity = android.view.Gravity.CENTER
            setTextColor(0x7798B0C8)
        }, FrameLayout.LayoutParams(-1, dp(36), android.view.Gravity.BOTTOM or android.view.Gravity.CENTER_HORIZONTAL).apply {
            bottomMargin = dp(28)
        })
        return overlay
    }

    private fun playSplashEntrance() {
        splashLogo?.apply {
            alpha = 0f
            scaleX = 0.58f
            scaleY = 0.58f
            rotation = -16f
            animate().alpha(1f).scaleX(1f).scaleY(1f).rotation(0f)
                .setDuration(780L)
                .setInterpolator(android.view.animation.OvershootInterpolator(1.15f))
                .start()
        }
        splashRing?.apply {
            alpha = 0f
            scaleX = 0.72f
            scaleY = 0.72f
            animate().alpha(0.82f).scaleX(1f).scaleY(1f).setDuration(900L)
                .setInterpolator(android.view.animation.DecelerateInterpolator()).start()
            android.animation.ObjectAnimator.ofFloat(this, View.ROTATION, 0f, 360f).apply {
                duration = 12000L
                repeatCount = android.animation.ValueAnimator.INFINITE
                interpolator = android.view.animation.LinearInterpolator()
                start()
            }
        }
        splashTitle?.apply {
            alpha = 0f
            translationY = dp(18).toFloat()
            animate().alpha(1f).translationY(0f).setStartDelay(300L).setDuration(620L)
                .setInterpolator(android.view.animation.DecelerateInterpolator()).start()
        }
        splashSubtitle?.apply {
            alpha = 0f
            translationY = dp(12).toFloat()
            animate().alpha(1f).translationY(0f).setStartDelay(520L).setDuration(650L)
                .setInterpolator(android.view.animation.DecelerateInterpolator()).start()
        }
    }

    private fun dismissSplashOverlay() {
        val overlay = splashOverlay ?: return
        overlay.animate().alpha(0f).setDuration(460L)
            .setInterpolator(android.view.animation.AccelerateDecelerateInterpolator())
            .withEndAction {
                (overlay.parent as? android.view.ViewGroup)?.removeView(overlay)
                splashRing?.animate()?.cancel()
                splashOverlay = null
                splashLogo = null
                splashRing = null
                splashTitle = null
                splashSubtitle = null
            }.start()
    }

    private fun openFacebookPage() {
        val page = Uri.parse("https://www.facebook.com/nadir.infograph.2025/")
        // Prefer the installed Facebook app, then Facebook Lite, then the browser.
        val packages = listOf("com.facebook.katana", "com.facebook.lite")
        for (packageName in packages) {
            try {
                startActivity(Intent(Intent.ACTION_VIEW, page).setPackage(packageName))
                return
            } catch (_: ActivityNotFoundException) { }
        }
        openExternal(page)
    }

    private fun openExternal(uri: Uri): Boolean {
        return try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
            true
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(this, "لا يوجد تطبيق مناسب لفتح هذا الرابط", Toast.LENGTH_SHORT).show()
            true
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
        super.onActivityResult(requestCode, resultCode, data)
        if (requestCode == FILE_CHOOSER_REQUEST) {
            val result = WebChromeClient.FileChooserParams.parseResult(resultCode, data)
            fileChooserCallback?.onReceiveValue(result)
            fileChooserCallback = null
        }
        else if (requestCode == RENAME_DOWNLOAD_REQUEST) {
            val destination = if (resultCode == RESULT_OK) data?.data else null
            val source = pendingRenameSource
            val downloadId = pendingRenameDownloadId
            try {
                if (destination != null && source != null && downloadId != null) {
                    val input = contentResolver.openInputStream(source)
                        ?: throw IllegalStateException("Cannot read downloaded file")
                    val output = contentResolver.openOutputStream(destination, "w")
                        ?: throw IllegalStateException("Cannot write destination file")
                    input.use { src -> output.use { dst -> src.copyTo(dst) } }
                    (getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager).remove(downloadId)
                    Toast.makeText(this, tr("تم حفظ النسخة بالاسم والمكان الجديدين"), Toast.LENGTH_LONG).show()
                }
            } catch (_: Exception) {
                Toast.makeText(this, tr("تعذّر نسخ الملف؛ احتفظنا بالنسخة الأصلية"), Toast.LENGTH_LONG).show()
            } finally {
                pendingRenameDownloadId = null
                pendingRenameSource = null
                if (destination != null) showDownloads()
            }
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == GPS_CITY_REQUEST) {
            if (grantResults.any { it == PackageManager.PERMISSION_GRANTED }) requestGpsCity()
            else Toast.makeText(this, "لم يتم منح صلاحية الموقع. يمكنك اختيار الولاية يدوياً.", Toast.LENGTH_LONG).show()
        } else if (requestCode == GEO_REQUEST) {
            val granted = grantResults.any { it == PackageManager.PERMISSION_GRANTED }
            val origin = pendingGeoOrigin
            if (origin != null) pendingGeoCallback?.invoke(origin, granted, false)
            pendingGeoCallback = null
            pendingGeoOrigin = null
        } else if (requestCode == MEDIA_REQUEST) {
            val request = pendingWebPermission
            if (request != null) {
                val granted = permissions.indices.all { grantResults.getOrNull(it) == PackageManager.PERMISSION_GRANTED }
                if (granted) request.grant(request.resources) else request.deny()
            }
            pendingWebPermission = null
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        outState.putString("currentRoute", currentRoute)
        webView.saveState(outState)
        super.onSaveInstanceState(outState)
    }

    override fun onBackPressed() {
        when {
            customView != null -> (webView.webChromeClient as? AgentChromeClient)?.onHideCustomView()
            drawer.visibility == View.VISIBLE -> closeDrawer()
            currentRoute != "/" && webView.canGoBack() -> webView.goBack()
            currentRoute != "/" -> navigate("/")
            else -> super.onBackPressed()
        }
    }

    override fun onDestroy() {
        mediaReceiver?.let { try { unregisterReceiver(it) } catch (_: Exception) { } }
        mediaReceiver = null
        dashboardHandler.removeCallbacks(clockTicker)
        try {
            (getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager).unregisterNetworkCallback(networkCallback)
        } catch (_: Exception) { }
        fileChooserCallback?.onReceiveValue(null)
        webView.stopLoading()
        webView.loadUrl("about:blank")
        webView.removeAllViews()
        webView.destroy()
        super.onDestroy()
    }

    companion object {
        private const val HOME_URL = "https://dzagent.app/"
        private const val FILE_CHOOSER_REQUEST = 4101
        private const val RENAME_DOWNLOAD_REQUEST = 4104
        private const val GEO_REQUEST = 4102
        private const val MEDIA_REQUEST = 4103
        private const val NOTIFICATION_REQUEST = 4105
        private const val GPS_CITY_REQUEST = 4106
    }
}
