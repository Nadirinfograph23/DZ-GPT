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
import android.webkit.CookieManager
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
import androidx.core.content.ContextCompat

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
    private var currentRoute = "/"
    private lateinit var webView: WebView
    private lateinit var loading: ProgressBar
    private lateinit var offlinePanel: LinearLayout
    private var fileChooserCallback: android.webkit.ValueCallback<Array<Uri>>? = null
    private var pendingGeoOrigin: String? = null
    private var pendingGeoCallback: GeolocationPermissions.Callback? = null
    private var pendingWebPermission: PermissionRequest? = null
    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null
    private var lastMainFrameError = false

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
        window.statusBarColor = AndroidColor.rgb(8, 12, 18)
        window.navigationBarColor = AndroidColor.rgb(8, 12, 18)
        window.decorView.systemUiVisibility = 0

        root = FrameLayout(this).apply { setBackgroundColor(AndroidColor.rgb(8, 12, 18)) }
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
            setPadding(dp(14), dp(7), dp(14), dp(7))
            setBackgroundColor(AndroidColor.rgb(8, 12, 18))
        }
        header.addView(TextView(this).apply {
            text = "☰"; textSize = 25f; gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE); setOnClickListener { openDrawer() }
        }, LinearLayout.LayoutParams(dp(48), dp(46)))
        val brand = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; gravity = android.view.Gravity.CENTER }
        brand.addView(TextView(this).apply {
            text = "DZ AGENT"; textSize = 17f; setTextColor(AndroidColor.WHITE)
            typeface = android.graphics.Typeface.DEFAULT_BOLD
        })
        brand.addView(TextView(this).apply {
            text = "منصتك الذكية الجزائرية"; textSize = 10f
            setTextColor(AndroidColor.LTGRAY)
        })
        header.addView(brand, LinearLayout.LayoutParams(0, -2, 1f))
        val actions = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER
        }
        agentHistoryButton = TextView(this).apply {
            text = "☷"; textSize = 22f; gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE); visibility = View.GONE
            contentDescription = "سجل المحادثات"
            setOnClickListener { webView.evaluateJavascript("document.querySelector('.dza-menu-btn')?.click()", null) }
        }
        agentNewChatButton = TextView(this).apply {
            text = "＋"; textSize = 26f; gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE); visibility = View.GONE
            contentDescription = "محادثة جديدة"
            setOnClickListener { webView.evaluateJavascript("document.querySelector('.dz-refresh-chat-btn')?.click()", null) }
        }
        homeFacebookButton = TextView(this).apply {
            text = "f"; textSize = 21f; gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE); visibility = View.GONE
            contentDescription = "صفحة المطور على Facebook"
            setOnClickListener { openExternal(Uri.parse("https://www.facebook.com/nadir.infograph.2025/")) }
        }
        homeCertificateButton = TextView(this).apply {
            text = "🇩🇿"; textSize = 19f; gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE); visibility = View.GONE
            contentDescription = "شهادة DZ AGENT الجزائرية"
            setOnClickListener { navigate("/certificate") }
        }
        homeChatButton = TextView(this).apply {
            text = "▤"; textSize = 21f; gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE); visibility = View.GONE
            contentDescription = "DZ CHAT"
            setOnClickListener { navigate("/dzchat") }
        }
        homeButton = TextView(this).apply {
            text = "⌂"; textSize = 23f; gravity = android.view.Gravity.CENTER
            setTextColor(AndroidColor.WHITE)
            setOnClickListener { navigate("/") }
        }
        actions.addView(homeFacebookButton, LinearLayout.LayoutParams(dp(34), dp(46)))
        actions.addView(homeCertificateButton, LinearLayout.LayoutParams(dp(34), dp(46)))
        actions.addView(homeChatButton, LinearLayout.LayoutParams(dp(34), dp(46)))
        actions.addView(agentHistoryButton, LinearLayout.LayoutParams(dp(40), dp(46)))
        actions.addView(agentNewChatButton, LinearLayout.LayoutParams(dp(40), dp(46)))
        actions.addView(homeButton, LinearLayout.LayoutParams(dp(40), dp(46)))
        header.addView(actions, LinearLayout.LayoutParams(-2, dp(46)))
        shell.addView(header, LinearLayout.LayoutParams(-1, dp(60)))

        val content = FrameLayout(this)
        homePanel = createHomePanel()
        content.addView(webView, FrameLayout.LayoutParams(-1, -1))
        content.addView(homePanel, FrameLayout.LayoutParams(-1, -1))
        shell.addView(content, LinearLayout.LayoutParams(-1, 0, 1f))
        shell.addView(loading, LinearLayout.LayoutParams(-1, dp(3)))
        bottomBar = createBottomBar()
        shell.addView(bottomBar, LinearLayout.LayoutParams(-1, dp(64)))
        root.addView(shell, FrameLayout.LayoutParams(-1, -1))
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
        setContentView(root)
        root.postDelayed({ showOnboardingStep(0) }, 1200)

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
            .setTitle(item.third + "  " + item.first)
            .setMessage(item.second)
            .setCancelable(false)
            .setPositiveButton(if (step == steps.lastIndex) "ابدأ الآن 🚀" else "التالي  ›") { _, _ ->
                if (step == steps.lastIndex) prefs.edit().putBoolean("dz-onboarding-v2", true).apply()
                else showOnboardingStep(step + 1)
            }
        if (step > 0) {
            builder.setNegativeButton("‹ السابق") { _, _ -> showOnboardingStep(step - 1) }
        } else {
            builder.setNegativeButton("تخطّي") { _, _ ->
                prefs.edit().putBoolean("dz-onboarding-v2", true).apply()
            }
        }
        builder.show()
    }

    private fun createHomePanel(): LinearLayout {
        val scroll = android.widget.ScrollView(this)
        val body = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(20), dp(18), dp(28))
            setBackgroundColor(AndroidColor.rgb(8, 12, 18))
        }
        body.addView(TextView(this).apply {
            text = "مرحباً بك في DZ AGENT 🇩🇿"; textSize = 23f
            setTextColor(AndroidColor.WHITE); gravity = android.view.Gravity.RIGHT
            typeface = android.graphics.Typeface.DEFAULT_BOLD
        })
        body.addView(TextView(this).apply {
            text = "كل خدماتك وأدواتك في واجهة واحدة"; textSize = 13f
            setTextColor(AndroidColor.LTGRAY); gravity = android.view.Gravity.RIGHT
            setPadding(0, dp(7), 0, dp(20))
        })
        val featured = listOf(
            Triple("✦", "DZ AGENT", "/dz-agent"),
            Triple("▶", "DZ VISION", "/dz-cinema"),
            Triple("⚒", "DZ TOOLS", "/tools"),
            Triple("◌", "DZ CHAT", "/dzchat")
        )
        val colors = listOf(0xFF284C91.toInt(), 0xFF9E1420.toInt(), 0xFF8A4C16.toInt(), 0xFF176B70.toInt())
        featured.forEachIndexed { index, item ->
            val tile = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = android.view.Gravity.CENTER_VERTICAL
                setPadding(dp(16), dp(12), dp(16), dp(12))
                background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(colors[index]); cornerRadius = dp(16).toFloat()
                }
                isClickable = true
                setOnClickListener { navigate(item.third) }
            }
            tile.addView(TextView(this).apply {
                text = item.first; textSize = 27f; gravity = android.view.Gravity.CENTER
                setTextColor(AndroidColor.WHITE)
            }, LinearLayout.LayoutParams(dp(48), dp(48)))
            val labels = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL; gravity = android.view.Gravity.CENTER_VERTICAL
                setPadding(dp(10), 0, dp(8), 0)
            }
            labels.addView(TextView(this).apply {
                text = item.second; textSize = 16f; setTextColor(AndroidColor.WHITE)
                typeface = android.graphics.Typeface.DEFAULT_BOLD
            })
            labels.addView(TextView(this).apply {
                text = when(item.third) {
                    "/dz-agent" -> "المساعد الذكي والإجابات"
                    "/dz-cinema" -> "أفلام ووثائقيات ومسلسلات"
                    "/tools" -> "مجموعة الأدوات والخدمات"
                    else -> "محادثاتك ومساعداتك"
                }
                textSize = 11f; setTextColor(0xFFDCE5F5.toInt())
                setPadding(0, dp(4), 0, 0)
            })
            tile.addView(labels, LinearLayout.LayoutParams(0, -2, 1f))
            tile.addView(TextView(this).apply {
                text = "‹"; textSize = 25f; setTextColor(AndroidColor.WHITE)
            })
            val params = LinearLayout.LayoutParams(-1, dp(78))
            params.bottomMargin = dp(10)
            body.addView(tile, params)
        }
        body.addView(TextView(this).apply {
            text = "استكشف جميع الأقسام"; textSize = 17f
            setTextColor(AndroidColor.WHITE); gravity = android.view.Gravity.RIGHT
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            setPadding(0, dp(12), 0, dp(10))
        })
        val all = listOf(
            "موسوعة المسلم" to "/quran", "DZ TUBE" to "/dz-tube",
            "OCR DZ" to "/ocr-dz", "WEB BUILDER" to "/web-builder",
            "مشاريعي" to "/my-projects", "DZ MEDIA" to "/media",
            "DZ GITHUB" to "/github-agent", "DZ EXCEL" to "/excel",
            "DZ LE3BA" to "/le3ba", "DZ 3D G" to "/dz-3d-g",
            "DZ RADIO" to "/radio", "الإحصائيات" to "/stats",
            "الشهادة" to "/certificate", "المقارنة" to "/benchmark", "عن DZ AGENT" to "/about"
        )
        all.chunked(2).forEach { pair ->
            val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
            pair.forEach { item ->
                val cell = TextView(this).apply {
                    text = item.first; textSize = 12f; gravity = android.view.Gravity.CENTER
                    setTextColor(AndroidColor.WHITE); setPadding(dp(5), dp(15), dp(5), dp(15))
                    background = android.graphics.drawable.GradientDrawable().apply {
                        setColor(0xFF182131.toInt()); cornerRadius = dp(12).toFloat()
                    }
                    isClickable = true; setOnClickListener { navigate(item.second) }
                }
                val params = LinearLayout.LayoutParams(0, dp(58), 1f)
                params.setMargins(dp(4), dp(4), dp(4), dp(4))
                row.addView(cell, params)
            }
            if (pair.size == 1) row.addView(View(this), LinearLayout.LayoutParams(0, dp(58), 1f))
            body.addView(row)
        }
        body.addView(TextView(this).apply {
            text = "تطوير : نذير حوامرية 2026 🇩🇿"; textSize = 11f
            setTextColor(0xFF8995A8.toInt()); gravity = android.view.Gravity.CENTER
            setPadding(0, dp(22), 0, dp(8))
        })
        scroll.addView(body)
        return LinearLayout(this).apply {
            addView(scroll, LinearLayout.LayoutParams(-1, -1))
        }
    }

    private fun createBottomBar(): LinearLayout {
        val bar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL; gravity = android.view.Gravity.CENTER
            setPadding(dp(3), dp(3), dp(3), dp(3)); setBackgroundColor(0xFF111A29.toInt())
        }
        val items = listOf(
            Triple("⌂", "الرئيسية", "/"),
            Triple("✦", "المساعد", "/dz-agent"),
            Triple("⚒", "الأدوات", "/tools"),
            Triple("◌", "الدردشة", "/dzchat"),
            Triple("▶", "VISION", "/dz-cinema")
        )
        items.forEach { item ->
            val active = currentRoute == item.third
            val cell = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL; gravity = android.view.Gravity.CENTER
                isClickable = true; setOnClickListener { navigate(item.third) }
            }
            cell.addView(TextView(this).apply {
                text = item.first; textSize = 21f; gravity = android.view.Gravity.CENTER
                setTextColor(if(active) 0xFF4C91FF.toInt() else AndroidColor.LTGRAY)
            })
            cell.addView(TextView(this).apply {
                text = item.second; textSize = 9f; gravity = android.view.Gravity.CENTER
                setTextColor(if(active) AndroidColor.WHITE else AndroidColor.LTGRAY)
            })
            bar.addView(cell, LinearLayout.LayoutParams(0, -1, 1f))
        }
        return bar
    }

    private fun createDrawer(): LinearLayout {
        val panel = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL; setBackgroundColor(0xFF111A29.toInt())
            elevation = dp(16).toFloat()
        }
        panel.addView(TextView(this).apply {
            text = "DZ AGENT 🇩🇿\\nالقائمة الرئيسية"; textSize = 19f
            setTextColor(AndroidColor.WHITE); gravity = android.view.Gravity.RIGHT
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            setPadding(dp(18), dp(25), dp(16), dp(20))
        })
        val list = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(10), 0, dp(10), dp(18)) }
        val scroll = android.widget.ScrollView(this)
        val items = listOf(
            "الرئيسية" to "/", "DZ AGENT" to "/dz-agent", "DZ CHAT" to "/dzchat",
            "المحادثة" to "/chat", "DZ TOOLS" to "/tools", "DZ VISION" to "/dz-cinema",
            "موسوعة المسلم" to "/quran", "DZ TUBE" to "/dz-tube", "OCR DZ" to "/ocr-dz",
            "WEB BUILDER" to "/web-builder", "مشاريعي" to "/my-projects", "DZ MEDIA" to "/media",
            "DZ GITHUB" to "/github-agent", "DZ EXCEL" to "/excel", "DZ LE3BA" to "/le3ba",
            "DZ 3D G" to "/dz-3d-g", "DZ RADIO" to "/radio", "الإحصائيات" to "/stats",
            "الشهادة" to "/certificate", "المقارنة" to "/benchmark", "عن DZ AGENT" to "/about"
        )
        items.forEach { item ->
            list.addView(TextView(this).apply {
                text = item.first; textSize = 14f; gravity = android.view.Gravity.CENTER_VERTICAL
                setTextColor(if(currentRoute == item.second) AndroidColor.WHITE else 0xFFD2D9E5.toInt())
                setPadding(dp(15), 0, dp(10), 0)
                if(currentRoute == item.second) background = android.graphics.drawable.GradientDrawable().apply {
                    setColor(0xFF263B5D.toInt()); cornerRadius = dp(10).toFloat()
                }
                isClickable = true; setOnClickListener { closeDrawer(); navigate(item.second) }
            }, LinearLayout.LayoutParams(-1, dp(46)))
        }
        scroll.addView(list)
        panel.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        return panel
    }

    private fun refreshHeaderActions() {
        val isAgent = currentRoute == "/dz-agent"
        val isHome = currentRoute == "/"
        homeFacebookButton.visibility = if (isHome) View.VISIBLE else View.GONE
        homeCertificateButton.visibility = if (isHome) View.VISIBLE else View.GONE
        homeChatButton.visibility = if (isHome) View.VISIBLE else View.GONE
        agentHistoryButton.visibility = if (isAgent) View.VISIBLE else View.GONE
        agentNewChatButton.visibility = if (isAgent) View.VISIBLE else View.GONE
        homeButton.visibility = if (isAgent) View.GONE else View.VISIBLE
    }

    private fun refreshBottomBar() {
        shell.removeView(bottomBar)
        bottomBar = createBottomBar()
        shell.addView(bottomBar, LinearLayout.LayoutParams(-1, dp(64)))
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

    private fun applyAgentAndroidStyle() {
        val script = """
            (function() {
              if (document.getElementById('dz-android-agent-style')) return;
              var style = document.createElement('style');
              style.id = 'dz-android-agent-style';
              style.textContent = `
                html, body, #root { height:100% !important; min-height:0 !important; overflow:hidden !important; }
                .dza-layout { height:100% !important; height:100dvh !important; min-height:0 !important; width:100% !important; overflow:hidden !important; background:#0b1220 !important; color:#edf2fa !important; font-family:Roboto,'Noto Sans Arabic','Segoe UI',sans-serif !important; }
                .dz-agent-header { display:none !important; }
                .dza-main { flex:1 1 auto !important; width:100% !important; min-width:0 !important; height:100% !important; min-height:0 !important; background:#0b1220 !important; }
                .dz-agent-body { height:100% !important; min-height:0 !important; padding-top:8px !important; }
                .dza-sidebar { position:fixed !important; top:0 !important; right:0 !important; left:auto !important; bottom:0 !important; width:min(86vw,340px) !important; max-width:calc(100vw - 28px) !important; height:100% !important; z-index:10001 !important; border-radius:18px 0 0 18px !important; transform:translateX(110%) !important; transition:transform .22s ease !important; box-shadow:-16px 0 42px rgba(0,0,0,.38) !important; background:#111c2d !important; }
                .dza-sidebar.dza-sidebar--open { transform:translateX(0) !important; }
                .dza-overlay { position:fixed !important; inset:0 !important; z-index:10000 !important; background:rgba(0,0,0,.58) !important; }
                .dza-layout .dz-input-area { padding:10px 12px max(12px, env(safe-area-inset-bottom)) !important; }
                .dza-layout .dz-send-btn { min-width:44px !important; min-height:44px !important; }
                .dza-layout .dz-chatbox { min-height:0 !important; }
                .dza-layout button { -webkit-tap-highlight-color:transparent; }
              `;
              document.head.appendChild(style);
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

        override fun onPageStarted(view: WebView, url: String, favicon: android.graphics.Bitmap?) {
            loading.visibility = View.VISIBLE
            offlinePanel.visibility = View.GONE
        }

        override fun onPageFinished(view: WebView, url: String) {
            loading.visibility = View.GONE
            lastMainFrameError = false
            offlinePanel.visibility = View.GONE
            CookieManager.getInstance().flush()
            val uri = Uri.parse(url)
            if (uri.host == "dzagent.app") {
                val knownRoutes = setOf("/", "/dz-agent", "/dzchat", "/chat", "/tools", "/dz-cinema", "/quran",
                    "/dz-tube", "/stats", "/web-builder", "/ocr-dz", "/le3ba", "/dz-3d-g", "/certificate",
                    "/github-agent", "/excel", "/radio", "/my-projects", "/media", "/benchmark", "/about")
                if (uri.path == "/" && currentRoute != "/") {
                    navigate("/")
                } else if (uri.path in knownRoutes && currentRoute != uri.path) {
                    currentRoute = uri.path ?: "/"
                    refreshBottomBar()
                    refreshHeaderActions()
                }
                if ((uri.path ?: currentRoute) == "/dz-agent") applyAgentAndroidStyle()
            }
        }

        override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
            if (request.isForMainFrame) {
                loading.visibility = View.GONE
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
                val needed = mutableListOf<String>()
                if (request.resources.contains(PermissionRequest.RESOURCE_VIDEO_CAPTURE) &&
                    ContextCompat.checkSelfPermission(this@ComposeActivity, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                    needed.add(Manifest.permission.CAMERA)
                }
                if (request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE) &&
                    ContextCompat.checkSelfPermission(this@ComposeActivity, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                    needed.add(Manifest.permission.RECORD_AUDIO)
                }
                if (needed.isEmpty()) {
                    request.grant(request.resources)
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
                type = "*/*"
            }
            return try {
                startActivityForResult(Intent.createChooser(intent, "اختيار ملف"), FILE_CHOOSER_REQUEST)
                true
            } catch (_: ActivityNotFoundException) {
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
        }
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
            val result = if (resultCode == RESULT_OK) {
                data?.data?.let { arrayOf(it) } ?: data?.clipData?.let { clip ->
                    Array(clip.itemCount) { index -> clip.getItemAt(index).uri }
                }
            } else null
            fileChooserCallback?.onReceiveValue(result)
            fileChooserCallback = null
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == GEO_REQUEST) {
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
            webView.canGoBack() -> webView.goBack()
            currentRoute != "/" -> navigate("/")
            else -> super.onBackPressed()
        }
    }

    override fun onDestroy() {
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
        private const val GEO_REQUEST = 4102
        private const val MEDIA_REQUEST = 4103
    }
}
