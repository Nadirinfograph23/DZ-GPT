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
        val shellBase = AndroidColor.rgb(9, 17, 30)
        window.statusBarColor = shellBase
        window.navigationBarColor = shellBase
        window.decorView.systemUiVisibility = 0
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
        val brandMark = TextView(this).apply {
            text = "DZ"
            textSize = 15f
            gravity = android.view.Gravity.CENTER
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            setTextColor(AndroidColor.WHITE)
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xFF1D5688.toInt())
                cornerRadius = dp(13).toFloat()
                setStroke(dp(1), 0xFFD7B56D.toInt())
            }
        }
        brand.addView(brandMark, LinearLayout.LayoutParams(dp(42), dp(42)))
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
            text = "منصتك الذكية الجزائرية"
            textSize = 10f
            setTextColor(0xFFAAB8CC.toInt())
        })
        brand.addView(brandText)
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
            openExternal(Uri.parse("https://www.facebook.com/nadir.infograph.2025/"))
        }.apply { textSize = 20f; visibility = View.GONE }
        homeCertificateButton = createShellAction("★", "شهادة DZ AGENT") {
            navigate("/certificate")
        }.apply { visibility = View.GONE }
        homeChatButton = createShellAction("▤", "DZ CHAT") {
            navigate("/dzchat")
        }.apply { visibility = View.GONE }
        homeButton = createShellAction("⌂", "الرئيسية") { navigate("/") }
        actions.addView(homeFacebookButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(homeCertificateButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(homeChatButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(agentHistoryButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(agentNewChatButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        actions.addView(homeButton, LinearLayout.LayoutParams(dp(38), dp(44)))
        header.addView(actions, LinearLayout.LayoutParams(-2, dp(44)))
        shell.addView(header, LinearLayout.LayoutParams(-1, dp(66)))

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
        ViewCompat.requestApplyInsets(root)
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
        val scroll = android.widget.ScrollView(this).apply {
            isFillViewport = true
            clipToPadding = false
            setBackgroundColor(0xFF0A1423.toInt())
        }
        val body = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(18), dp(18), dp(18), dp(28))
            setBackgroundColor(0xFF0A1423.toInt())
        }

        val hero = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = android.view.Gravity.RIGHT
            setPadding(dp(20), dp(20), dp(20), dp(20))
            background = android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.TL_BR,
                intArrayOf(0xFF173B62.toInt(), 0xFF10243D.toInt(), 0xFF111B2C.toInt())
            ).apply {
                cornerRadius = dp(22).toFloat()
                setStroke(dp(1), 0xFF31577E.toInt())
            }
        }
        hero.addView(TextView(this).apply {
            text = "DZ AGENT  •  الذكاء الاصطناعي الجزائري"
            textSize = 10f
            letterSpacing = 0.06f
            setTextColor(0xFFFFD98A.toInt())
            gravity = android.view.Gravity.RIGHT
        })
        hero.addView(TextView(this).apply {
            text = "كل عالمك الرقمي،\nفي مكان واحد."
            textSize = 25f
            setTextColor(AndroidColor.WHITE)
            gravity = android.view.Gravity.RIGHT
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            setPadding(0, dp(12), 0, dp(5))
        })
        hero.addView(TextView(this).apply {
            text = "مساعد ذكي، أدوات إنتاجية، مشاهدة وترفيه، ومعرفة."
            textSize = 12f
            setTextColor(0xFFCFD9E8.toInt())
            gravity = android.view.Gravity.RIGHT
        })
        val startButton = TextView(this).apply {
            text = "✦   ابدأ محادثة جديدة"
            textSize = 13f
            gravity = android.view.Gravity.CENTER
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            setTextColor(0xFF0B1728.toInt())
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xFFE3BD72.toInt())
                cornerRadius = dp(13).toFloat()
            }
            isClickable = true
            setOnClickListener { navigate("/dz-agent") }
            setPadding(dp(16), 0, dp(16), 0)
        }
        val startParams = LinearLayout.LayoutParams(-2, dp(44))
        startParams.topMargin = dp(16)
        hero.addView(startButton, startParams)
        body.addView(hero, LinearLayout.LayoutParams(-1, -2))

        data class Destination(val icon: String, val title: String, val route: String, val subtitle: String)
        data class Group(val title: String, val destinations: List<Destination>)
        val groups = listOf(
            Group("المساعد والتواصل", listOf(
                Destination("✦", "DZ AGENT", "/dz-agent", "المساعد الذكي"),
                Destination("▤", "DZ CHAT", "/dzchat", "محادثات وتواصل"),
                Destination("◉", "المحادثة", "/chat", "واجهة الدردشة"),
                Destination("⚙", "DZ TOOLS", "/tools", "الأدوات الذكية")
            )),
            Group("الإبداع والإنتاجية", listOf(
                Destination("⌘", "WEB BUILDER", "/web-builder", "إنشاء المواقع"),
                Destination("▣", "OCR DZ", "/ocr-dz", "استخراج النصوص"),
                Destination("▦", "DZ EXCEL", "/excel", "الجداول الذكية"),
                Destination("⌁", "DZ GITHUB", "/github-agent", "المشاريع البرمجية"),
                Destination("✧", "DZ MEDIA", "/media", "إنشاء الوسائط"),
                Destination("▧", "مشاريعي", "/my-projects", "ملفاتك المحفوظة")
            )),
            Group("المشاهدة والترفيه", listOf(
                Destination("▶", "DZ VISION", "/dz-cinema", "أفلام ووثائقيات"),
                Destination("▷", "DZ TUBE", "/dz-tube", "فيديوهات YouTube"),
                Destination("♟", "DZ LE3BA", "/le3ba", "الألعاب"),
                Destination("◇", "DZ 3D G", "/dz-3d-g", "ألعاب ثلاثية الأبعاد"),
                Destination("♫", "DZ RADIO", "/radio", "إذاعات مباشرة")
            )),
            Group("المعرفة وحسابك", listOf(
                Destination("۞", "موسوعة المسلم", "/quran", "القرآن والحديث والأذكار"),
                Destination("▥", "الإحصائيات", "/stats", "ملخص الاستخدام"),
                Destination("★", "الشهادة", "/certificate", "شهادة DZ AGENT"),
                Destination("≋", "المقارنة", "/benchmark", "اختبارات الأداء"),
                Destination("ⓘ", "عن DZ AGENT", "/about", "حول المنصة")
            ))
        )

        groups.forEach { group ->
            val heading = TextView(this).apply {
                text = group.title
                textSize = 15f
                setTextColor(AndroidColor.WHITE)
                typeface = android.graphics.Typeface.DEFAULT_BOLD
                gravity = android.view.Gravity.RIGHT
                setPadding(0, dp(22), 0, dp(9))
            }
            body.addView(heading)
            group.destinations.chunked(2).forEach { pair ->
                val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
                pair.forEach { destination ->
                    val card = LinearLayout(this).apply {
                        orientation = LinearLayout.HORIZONTAL
                        gravity = android.view.Gravity.CENTER_VERTICAL
                        setPadding(dp(11), dp(10), dp(10), dp(10))
                        background = android.graphics.drawable.GradientDrawable().apply {
                            setColor(0xFF121F31.toInt())
                            cornerRadius = dp(16).toFloat()
                            setStroke(dp(1), 0xFF24364D.toInt())
                        }
                        isClickable = true
                        setOnClickListener { navigate(destination.route) }
                    }
                    val icon = TextView(this).apply {
                        text = destination.icon
                        textSize = 21f
                        gravity = android.view.Gravity.CENTER
                        setTextColor(0xFFE8C47B.toInt())
                        background = android.graphics.drawable.GradientDrawable().apply {
                            setColor(0xFF203B59.toInt())
                            cornerRadius = dp(12).toFloat()
                        }
                    }
                    card.addView(icon, LinearLayout.LayoutParams(dp(42), dp(42)))
                    val labels = LinearLayout(this).apply {
                        orientation = LinearLayout.VERTICAL
                        gravity = android.view.Gravity.CENTER_VERTICAL
                        setPadding(dp(10), 0, 0, 0)
                    }
                    labels.addView(TextView(this).apply {
                        text = destination.title
                        textSize = 11f
                        setTextColor(AndroidColor.WHITE)
                        typeface = android.graphics.Typeface.DEFAULT_BOLD
                        maxLines = 1
                    })
                    labels.addView(TextView(this).apply {
                        text = destination.subtitle
                        textSize = 9f
                        setTextColor(0xFF9EACC0.toInt())
                        maxLines = 1
                    })
                    card.addView(labels, LinearLayout.LayoutParams(0, -2, 1f))
                    val params = LinearLayout.LayoutParams(0, dp(68), 1f)
                    params.setMargins(dp(4), dp(4), dp(4), dp(4))
                    row.addView(card, params)
                }
                if (pair.size == 1) row.addView(View(this), LinearLayout.LayoutParams(0, dp(68), 1f))
                body.addView(row)
            }
        }

        body.addView(TextView(this).apply {
            text = "تطوير نذير حوامرية  •  DZ AGENT 2026"
            textSize = 10f
            setTextColor(0xFF74849A.toInt())
            gravity = android.view.Gravity.CENTER
            setPadding(0, dp(28), 0, dp(8))
        })
        scroll.addView(body)
        return LinearLayout(this).apply { addView(scroll, LinearLayout.LayoutParams(-1, -1)) }
    }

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
            Triple("⌂", "الرئيسية", "/"),
            Triple("✦", "المساعد", "/dz-agent"),
            Triple("▶", "DZ VISION", "/dz-cinema"),
            Triple("⚙", "الأدوات", "/tools"),
            Triple("☷", "الأقسام", "__services__")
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
                text = item.first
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
            orientation = LinearLayout.HORIZONTAL
            gravity = android.view.Gravity.CENTER_VERTICAL
            setPadding(dp(12), dp(14), dp(12), dp(14))
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xFF1A3553.toInt())
                cornerRadius = dp(17).toFloat()
                setStroke(dp(1), 0xFF34597E.toInt())
            }
        }
        val mark = TextView(this).apply {
            text = "DZ"
            textSize = 16f
            gravity = android.view.Gravity.CENTER
            typeface = android.graphics.Typeface.DEFAULT_BOLD
            setTextColor(AndroidColor.WHITE)
            background = android.graphics.drawable.GradientDrawable().apply {
                setColor(0xFF1D5688.toInt())
                cornerRadius = dp(12).toFloat()
                setStroke(dp(1), 0xFFD7B56D.toInt())
            }
        }
        drawerBrand.addView(mark, LinearLayout.LayoutParams(dp(42), dp(42)))
        val brandCopy = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(11), 0, 0, 0)
            gravity = android.view.Gravity.CENTER_VERTICAL
        }
        brandCopy.addView(TextView(this).apply {
            text = "DZ AGENT"
            textSize = 16f
            setTextColor(AndroidColor.WHITE)
            typeface = android.graphics.Typeface.DEFAULT_BOLD
        })
        brandCopy.addView(TextView(this).apply {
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
                DrawerItem("◉", "المحادثة", "/chat")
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
                    text = item.icon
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
        }
        scroll.addView(list)
        panel.addView(scroll, LinearLayout.LayoutParams(-1, 0, 1f))
        panel.addView(TextView(this).apply {
            text = "DZ AGENT  •  صُنع في الجزائر 🇩🇿"
            textSize = 10f
            gravity = android.view.Gravity.CENTER
            setTextColor(0xFF8294AA.toInt())
            setPadding(0, dp(10), 0, dp(5))
        }, LinearLayout.LayoutParams(-1, -2))
        return panel
    }

    private fun createShellAction(glyph: String, description: String, action: () -> Unit): TextView {
        return TextView(this).apply {
            text = glyph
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
