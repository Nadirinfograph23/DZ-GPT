package com.nadirinfograph.dzagent

import android.annotation.SuppressLint
import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Bundle
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.snapshots.SnapshotStateList
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import coil.compose.AsyncImage
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

private val AppBg = Color(0xFF0C1118)
private val Panel = Color(0xFF151D27)
private val Panel2 = Color(0xFF1B2633)
private val Accent = Color(0xFF35B6D5)
private val TextMain = Color(0xFFF4F7FA)
private val TextMuted = Color(0xFF9AA8B7)
private val VisionBg = Color(0xFF080808)
private val VisionRed = Color(0xFFE50914)

class ComposeActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = android.graphics.Color.rgb(12, 17, 24)
        window.navigationBarColor = android.graphics.Color.rgb(12, 17, 24)
        setContent {
            MaterialTheme(colorScheme = darkColorScheme(
                primary = Accent, background = AppBg, surface = Panel,
                onBackground = TextMain, onSurface = TextMain
            )) {
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    AgentApp(isOnline = { onlineNow() })
                }
            }
        }
    }

    private fun onlineNow(): Boolean {
        val manager = getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager
        val network = manager.activeNetwork ?: return false
        val caps = manager.getNetworkCapabilities(network) ?: return false
        return caps.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET) &&
            (caps.hasTransport(NetworkCapabilities.TRANSPORT_WIFI) ||
             caps.hasTransport(NetworkCapabilities.TRANSPORT_CELLULAR) ||
             caps.hasTransport(NetworkCapabilities.TRANSPORT_ETHERNET))
    }
}

private enum class AppTab { HOME, CHAT, TOOLS, LIBRARY, VISION }
private data class ChatLine(val role: String, val content: String)
private data class VisionVideo(
    val id: String,
    val title: String,
    val videoId: String,
    val thumbnail: String,
    val description: String = "",
    val channel: String = "",
    val duration: Int = 0,
    val views: Long = 0,
    val embedStatus: String = "unverified"
)

@Composable
private fun AgentApp(isOnline: () -> Boolean) {
    val context = LocalContext.current
    var tab by remember { mutableStateOf(AppTab.HOME) }
    var online by remember { mutableStateOf(isOnline()) }
    val chatLines = remember { mutableStateListOf<ChatLine>().apply { addAll(loadChatHistory(context)) } }
    var chatDraft by remember { mutableStateOf("") }
    val savedVideos = remember { mutableStateListOf<VisionVideo>().apply { addAll(loadVideos(context, "saved")) } }
    val recentVideos = remember { mutableStateListOf<VisionVideo>().apply { addAll(loadVideos(context, "recent")) } }
    var selectedVideo by remember { mutableStateOf<VisionVideo?>(null) }
    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val drawerScope = rememberCoroutineScope()

    LaunchedEffect(Unit) {
        while (true) {
            online = isOnline()
            delay(2500)
        }
    }

    fun saveVideo(video: VisionVideo, saved: Boolean) {
        if (saved) {
            if (savedVideos.none { it.videoId == video.videoId }) savedVideos.add(0, video)
        } else savedVideos.removeAll { it.videoId == video.videoId }
        saveVideos(context, "saved", savedVideos)
    }

    fun markRecent(video: VisionVideo) {
        recentVideos.removeAll { it.videoId == video.videoId }
        recentVideos.add(0, video)
        while (recentVideos.size > 20) recentVideos.removeAt(recentVideos.lastIndex)
        saveVideos(context, "recent", recentVideos)
    }

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(containerColor = Panel) {
                Text("DZ AGENT", color = TextMain, fontWeight = FontWeight.ExtraBold, fontSize = 22.sp, modifier = Modifier.padding(horizontal = 22.dp, vertical = 24.dp))
                val drawerItems = listOf(
                    Triple(AppTab.HOME, "الرئيسية", Icons.Default.Home),
                    Triple(AppTab.CHAT, "المحادثة الذكية", Icons.Default.Chat),
                    Triple(AppTab.TOOLS, "الأدوات والخدمات", Icons.Default.GridView),
                    Triple(AppTab.LIBRARY, "مكتبتي", Icons.Default.Bookmarks),
                    Triple(AppTab.VISION, "DZ VISION", Icons.Default.PlayCircle)
                )
                drawerItems.forEach { item ->
                    NavigationDrawerItem(
                        label = { Text(item.second) },
                        selected = tab == item.first,
                        onClick = {
                            tab = item.first
                            drawerScope.launch { drawerState.close() }
                        },
                        icon = { Icon(item.third, contentDescription = item.second) },
                        modifier = Modifier.padding(horizontal = 10.dp),
                        colors = NavigationDrawerItemDefaults.colors(
                            selectedContainerColor = Panel2,
                            selectedIconColor = if (item.first == AppTab.VISION) VisionRed else Accent,
                            selectedTextColor = TextMain,
                            unselectedIconColor = TextMuted,
                            unselectedTextColor = TextMuted
                        )
                    )
                }
            }
        }
    ) {
    Scaffold(
        containerColor = AppBg,
        topBar = {
            if (tab != AppTab.VISION) {
                Row(
                    modifier = Modifier.fillMaxWidth().background(AppBg).padding(horizontal = 18.dp, vertical = 13.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(Modifier.size(42.dp).clip(RoundedCornerShape(13.dp)).background(Accent), contentAlignment = Alignment.Center) {
                        Text("DZ", color = Color(0xFF07131A), fontWeight = FontWeight.Black, fontSize = 17.sp)
                    }
                    Spacer(Modifier.width(11.dp))
                    Column(Modifier.weight(1f)) {
                        Text("DZ AGENT", color = TextMain, fontWeight = FontWeight.Bold, fontSize = 17.sp)
                        Text("مساعدك الذكي", color = TextMuted, fontSize = 11.sp)
                    }
                    Row(
                        modifier = Modifier.clip(CircleShape).background(if (online) Color(0xFF15352F) else Color(0xFF3A2525)).padding(horizontal = 10.dp, vertical = 7.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Box(Modifier.size(7.dp).clip(CircleShape).background(if (online) Color(0xFF39C58A) else Color(0xFFFF7777)))
                        Spacer(Modifier.width(6.dp))
                        Text(if (online) "متصل" else "دون اتصال", color = if (online) Color(0xFF7DE0B4) else Color(0xFFFFA0A0), fontSize = 11.sp)
                    }
                    IconButton(onClick = { drawerScope.launch { drawerState.open() } }) {
                        Icon(Icons.Default.Menu, contentDescription = "القائمة", tint = TextMain)
                    }
                }
            }
        },
        bottomBar = {
            NavigationBar(containerColor = Color(0xFF111821), contentColor = TextMuted) {
                val tabs = listOf(
                    Triple(AppTab.HOME, "الرئيسية", Icons.Default.Home),
                    Triple(AppTab.CHAT, "المحادثة", Icons.Default.Chat),
                    Triple(AppTab.TOOLS, "الأدوات", Icons.Default.GridView),
                    Triple(AppTab.LIBRARY, "المحفوظات", Icons.Default.Bookmarks),
                    Triple(AppTab.VISION, "DZ VISION", Icons.Default.PlayCircle)
                )
                tabs.forEach { item ->
                    NavigationBarItem(
                        selected = tab == item.first,
                        onClick = { tab = item.first },
                        icon = { Icon(item.third, contentDescription = item.second) },
                        label = { Text(item.second, fontSize = 9.sp, maxLines = 1) },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = if (item.first == AppTab.VISION) VisionRed else Accent,
                            selectedTextColor = if (item.first == AppTab.VISION) VisionRed else Accent,
                            indicatorColor = Panel2,
                            unselectedIconColor = TextMuted,
                            unselectedTextColor = TextMuted
                        )
                    )
                }
            }
        }
    ) { padding ->
        Box(Modifier.fillMaxSize().padding(padding)) {
            when (tab) {
                AppTab.HOME -> HomeScreen(
                    onChat = { tab = AppTab.CHAT },
                    onTools = { tab = AppTab.TOOLS },
                    onVision = { tab = AppTab.VISION }
                )
                AppTab.CHAT -> ChatScreen(chatLines, chatDraft, { chatDraft = it }, online)
                AppTab.TOOLS -> ToolsScreen { prompt -> chatDraft = prompt; tab = AppTab.CHAT }
                AppTab.LIBRARY -> LibraryScreen(
                    savedVideos = savedVideos,
                    recentVideos = recentVideos,
                    onOpen = { selectedVideo = it; markRecent(it); tab = AppTab.VISION }
                )
                AppTab.VISION -> VisionScreen(
                    online = online,
                    savedVideos = savedVideos,
                    selectedVideo = selectedVideo,
                    onSelectVideo = { selectedVideo = it; markRecent(it) },
                    onCloseVideo = { selectedVideo = null },
                    onToggleSaved = { video -> saveVideo(video, savedVideos.none { it.videoId == video.videoId }) },
                    onOpenMenu = { drawerScope.launch { drawerState.open() } }
                )
            }
        }
    }
    }
}

@Composable
private fun HomeScreen(onChat: () -> Unit, onTools: () -> Unit, onVision: () -> Unit) {
    LazyColumn(
        modifier = Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 12.dp, bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column {
                Text("مرحباً بك في", color = TextMuted, fontSize = 14.sp)
                Text("DZ AGENT", color = TextMain, fontSize = 29.sp, fontWeight = FontWeight.ExtraBold)
                Text("ماذا تريد أن تنجز اليوم؟", color = TextMuted, fontSize = 14.sp)
            }
        }
        item {
            Surface(
                modifier = Modifier.fillMaxWidth().clickable { onChat() },
                shape = RoundedCornerShape(22.dp), color = Panel2
            ) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.AutoAwesome, contentDescription = null, tint = Accent, modifier = Modifier.size(24.dp))
                        Spacer(Modifier.width(9.dp))
                        Text("ابدأ محادثة ذكية", color = TextMain, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    }
                    Text("اسأل، ابحث، حلّل، واكتب باللغة التي تفضلها.", color = TextMuted, fontSize = 13.sp)
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                        Text("ابدأ الآن  ←", color = Accent, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
        item { Text("استكشف أقسام التطبيق", color = TextMain, fontSize = 17.sp, fontWeight = FontWeight.Bold) }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                HomeTile("الأدوات الذكية", "خدمات ومهام", Icons.Default.Build, Modifier.weight(1f), onTools)
                HomeTile("DZ VISION", "أفلام ووثائقيات", Icons.Default.PlayCircle, Modifier.weight(1f), onVision, VisionRed)
            }
        }
        item {
            Surface(shape = RoundedCornerShape(18.dp), color = Panel, modifier = Modifier.fillMaxWidth()) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Default.CloudSync, contentDescription = null, tint = Accent)
                    Spacer(Modifier.width(12.dp))
                    Column {
                        Text("خدمات متصلة", color = TextMain, fontWeight = FontWeight.SemiBold)
                        Text("تحتاج المحادثة والبحث المباشر إلى اتصال بالإنترنت.", color = TextMuted, fontSize = 12.sp)
                    }
                }
            }
        }
    }
}

@Composable
private fun HomeTile(title: String, subtitle: String, icon: androidx.compose.ui.graphics.vector.ImageVector, modifier: Modifier, onClick: () -> Unit, tint: Color = Accent) {
    Surface(modifier = modifier.height(126.dp).clickable { onClick() }, shape = RoundedCornerShape(18.dp), color = Panel) {
        Column(Modifier.padding(15.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
            Icon(icon, contentDescription = null, tint = tint, modifier = Modifier.size(25.dp))
            Text(title, color = TextMain, fontWeight = FontWeight.Bold, fontSize = 14.sp)
            Text(subtitle, color = TextMuted, fontSize = 11.sp)
        }
    }
}

@Composable
private fun ChatScreen(
    lines: SnapshotStateList<ChatLine>,
    draft: String,
    onDraftChange: (String) -> Unit,
    online: Boolean
) {
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    LaunchedEffect(lines.size) { saveChatHistory(context, lines) }

    fun send() {
        if (draft.isBlank() || busy || !online) return
        val prompt = draft.trim()
        onDraftChange("")
        lines.add(ChatLine("user", prompt))
        val requestHistory = lines.toList()
        busy = true
        error = null
        scope.launch {
            try {
                val answer = withContext(Dispatchers.IO) { requestDzAgent(requestHistory) }
                lines.add(ChatLine("assistant", answer))
            } catch (_: Exception) {
                error = "تعذر الحصول على الرد. تحقق من الاتصال وحاول مجدداً."
            } finally {
                busy = false
            }
        }
    }

    Column(Modifier.fillMaxSize()) {
        if (!online) {
            Surface(color = Color(0xFF3A2525), modifier = Modifier.fillMaxWidth()) {
                Text("أنت دون اتصال. أعد الاتصال لاستخدام خدمات الذكاء الاصطناعي.", color = Color(0xFFFFC1C1), fontSize = 12.sp, modifier = Modifier.padding(12.dp))
            }
        }
        if (lines.isEmpty()) {
            Column(Modifier.weight(1f).fillMaxWidth().padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                Icon(Icons.Default.Forum, contentDescription = null, tint = Accent, modifier = Modifier.size(46.dp))
                Spacer(Modifier.height(14.dp))
                Text("كيف أساعدك اليوم؟", color = TextMain, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                Text("اكتب سؤالك وسأحاول مساعدتك.", color = TextMuted, fontSize = 13.sp)
            }
        } else {
            LazyColumn(Modifier.weight(1f).fillMaxWidth(), contentPadding = PaddingValues(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                items(lines) { line ->
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = if (line.role == "user") Arrangement.Start else Arrangement.End) {
                        Surface(
                            shape = RoundedCornerShape(18.dp),
                            color = if (line.role == "user") Color(0xFF203849) else Panel,
                            modifier = Modifier.widthIn(max = 310.dp)
                        ) {
                            Text(line.content, color = TextMain, fontSize = 14.sp, lineHeight = 22.sp, modifier = Modifier.padding(14.dp))
                        }
                    }
                }
                if (busy) item { Text("DZ AGENT يكتب...", color = Accent, fontSize = 12.sp) }
            }
        }
        error?.let { Text(it, color = Color(0xFFFF9292), fontSize = 12.sp, modifier = Modifier.padding(horizontal = 16.dp)) }
        Row(Modifier.fillMaxWidth().background(Panel).padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(
                value = draft,
                onValueChange = { onDraftChange(it); error = null },
                modifier = Modifier.weight(1f),
                placeholder = { Text("اكتب رسالتك هنا...", color = TextMuted) },
                singleLine = false,
                maxLines = 4,
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                keyboardActions = KeyboardActions(onSend = { send() }),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedTextColor = TextMain, unfocusedTextColor = TextMain,
                    focusedBorderColor = Accent, unfocusedBorderColor = Color(0xFF344252),
                    cursorColor = Accent
                )
            )
            Spacer(Modifier.width(7.dp))
            FilledIconButton(onClick = { send() }, enabled = draft.isNotBlank() && !busy && online) {
                Icon(Icons.Default.Send, contentDescription = "إرسال")
            }
        }
    }
}

private fun requestDzAgent(history: List<ChatLine>): String {
    val connection = (URL("https://dzagent.app/api/dz-agent-chat").openConnection() as HttpURLConnection).apply {
        requestMethod = "POST"
        connectTimeout = 20000
        readTimeout = 90000
        doOutput = true
        setRequestProperty("Content-Type", "application/json; charset=utf-8")
        setRequestProperty("Cache-Control", "no-store")
    }
    try {
        val messages = JSONArray()
        history.forEach { line -> messages.put(JSONObject().put("role", line.role).put("content", line.content)) }
        connection.outputStream.use { it.write(JSONObject().put("messages", messages).toString().toByteArray(Charsets.UTF_8)) }
        val status = connection.responseCode
        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val body = stream.bufferedReader(Charsets.UTF_8).use { it.readText() }
        if (status !in 200..299) throw IllegalStateException("HTTP $status")
        val content = JSONObject(body).optString("content", "").trim()
        if (content.isBlank()) throw IllegalStateException("Empty response")
        return content
    } finally { connection.disconnect() }
}

private data class ToolAction(val title: String, val detail: String, val icon: androidx.compose.ui.graphics.vector.ImageVector, val prompt: String)

@Composable
private fun ToolsScreen(onToolSelected: (String) -> Unit) {
    val tools = listOf(
        ToolAction("البحث الذكي", "ابحث عن معلومة حديثة مع المصادر", Icons.Default.Search, "ابحث على الإنترنت عن: "),
        ToolAction("الأخبار الجزائرية", "آخر المستجدات من مصادر موثوقة", Icons.Default.Feed, "أعطني آخر الأخبار الجزائرية اليوم مع المصادر."),
        ToolAction("الطقس", "توقعات الطقس حسب الولاية", Icons.Default.WbSunny, "أعطني حالة الطقس وتوقعات اليوم في "),
        ToolAction("الرياضة", "مباريات ونتائج كرة القدم", Icons.Default.SportsSoccer, "أعطني مباريات ونتائج كرة القدم اليوم في "),
        ToolAction("مواقيت الصلاة", "المواقيت حسب المدينة", Icons.Default.AccessTime, "أعطني مواقيت الصلاة في "),
        ToolAction("الخرائط والأماكن", "ابحث عن أماكن وخدمات قريبة", Icons.Default.Map, "ابحث عن "),
        ToolAction("التعلّم والشرح", "شروحات ودروس منظمة", Icons.Default.School, "اشرح لي بالتفصيل: "),
        ToolAction("الصور والوسائط", "مساعدة في إنشاء ومعالجة الوسائط", Icons.Default.Image, "أريد المساعدة في إنشاء صورة أو معالجة وسيط: "),
        ToolAction("البرمجة", "مساعدة في الكود والمشاريع", Icons.Default.Code, "ساعدني في البرمجة: ")
    )
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item {
            Text("الأدوات والخدمات", color = TextMain, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            Text("اختر الخدمة لفتح محادثة جاهزة، ثم أضف طلبك.", color = TextMuted, fontSize = 13.sp)
            Spacer(Modifier.height(10.dp))
        }
        items(tools) { tool ->
            Surface(
                shape = RoundedCornerShape(16.dp), color = Panel,
                modifier = Modifier.fillMaxWidth().clickable { onToolSelected(tool.prompt) }
            ) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(tool.icon, contentDescription = null, tint = Accent, modifier = Modifier.size(26.dp))
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Text(tool.title, color = TextMain, fontWeight = FontWeight.SemiBold)
                        Text(tool.detail, color = TextMuted, fontSize = 12.sp)
                    }
                    Icon(Icons.Default.ChevronLeft, contentDescription = null, tint = TextMuted)
                }
            }
        }
    }
}

@Composable
private fun LibraryScreen(
    savedVideos: List<VisionVideo>,
    recentVideos: List<VisionVideo>,
    onOpen: (VisionVideo) -> Unit
) {
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item {
            Text("مكتبتي", color = TextMain, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            Text("قائمتك وسجل المشاهدة محفوظان على هذا الجهاز.", color = TextMuted, fontSize = 12.sp)
        }
        item { Text("قائمتي", color = TextMain, fontSize = 18.sp, fontWeight = FontWeight.Bold) }
        if (savedVideos.isEmpty()) {
            item { EmptyLibrary("لم تضف أي فيديو بعد.") }
        } else {
            items(savedVideos, key = { "saved-" + it.videoId }) { video -> LibraryVideoRow(video, onOpen) }
        }
        item { Text("تابع المشاهدة", color = TextMain, fontSize = 18.sp, fontWeight = FontWeight.Bold) }
        if (recentVideos.isEmpty()) {
            item { EmptyLibrary("ستظهر هنا الفيديوهات التي فتحتها.") }
        } else {
            items(recentVideos, key = { "recent-" + it.videoId }) { video -> LibraryVideoRow(video, onOpen) }
        }
    }
}

@Composable
private fun EmptyLibrary(message: String) {
    Surface(shape = RoundedCornerShape(14.dp), color = Panel, modifier = Modifier.fillMaxWidth()) {
        Text(message, color = TextMuted, fontSize = 13.sp, modifier = Modifier.padding(18.dp))
    }
}

@Composable
private fun LibraryVideoRow(video: VisionVideo, onOpen: (VisionVideo) -> Unit) {
    Row(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(Panel).clickable { onOpen(video) }.padding(9.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        AsyncImage(model = video.thumbnail, contentDescription = null, modifier = Modifier.size(width = 112.dp, height = 68.dp).clip(RoundedCornerShape(9.dp)))
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Text(video.title, color = TextMain, fontWeight = FontWeight.SemiBold, maxLines = 2)
            Text(video.channel, color = TextMuted, fontSize = 11.sp)
        }
        Icon(Icons.Default.PlayCircle, contentDescription = "تشغيل", tint = VisionRed)
    }
}

private val visionCategories = listOf(
    "الكل" to ("all" to "أفلام ومسلسلات ووثائقيات"),
    "إعلانات" to ("trailers" to "إعلانات أفلام رسمية"),
    "أفلام" to ("movies" to "أفلام متاحة للتضمين"),
    "كرتون" to ("animation" to "رسوم متحركة"),
    "جزائري" to ("algerian-series" to "مسلسلات جزائرية"),
    "تركي تاريخي" to ("turkish-series" to "عثمان والسلطان محمد"),
    "وثائقيات" to ("documentary" to "أفلام وثائقية")
)

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun VisionScreen(
    online: Boolean,
    savedVideos: List<VisionVideo>,
    selectedVideo: VisionVideo?,
    onSelectVideo: (VisionVideo) -> Unit,
    onCloseVideo: () -> Unit,
    onToggleSaved: (VisionVideo) -> Unit,
    onOpenMenu: () -> Unit
) {
    var query by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("all") }
    var results by remember { mutableStateOf<List<VisionVideo>>(emptyList()) }
    var loading by remember { mutableStateOf(false) }
    var message by remember { mutableStateOf("اختر قسماً أو ابحث عن عنوان لمشاهدة النتائج المتاحة.") }
    val scope = rememberCoroutineScope()

    LaunchedEffect(online) {
        if (online && results.isEmpty() && !loading && selectedVideo == null) {
            loading = true
            try {
                val payload = withContext(Dispatchers.IO) { requestVisionSearch("وثائقيات عربية", "documentary") }
                results = payload.first
                message = payload.second
                category = "documentary"
            } catch (_: Exception) {
                message = "اختر قسماً أو ابحث عن عنوان لمشاهدة النتائج المتاحة."
            } finally { loading = false }
        }
    }

    fun search(term: String, categoryId: String = category) {
        if (term.trim().length < 2 || loading || !online) return
        loading = true
        message = "جارٍ البحث في المحتوى المتاح..."
        category = categoryId
        scope.launch {
            try {
                val payload = withContext(Dispatchers.IO) { requestVisionSearch(term.trim(), categoryId) }
                results = payload.first
                message = payload.second
            } catch (_: Exception) {
                message = "تعذّر البحث الآن. تحقق من الاتصال ثم أعد المحاولة."
            } finally { loading = false }
        }
    }

    Column(Modifier.fillMaxSize().background(VisionBg)) {
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text("DZ", color = VisionRed, fontSize = 28.sp, fontWeight = FontWeight.Black)
            Spacer(Modifier.width(5.dp))
            Text("VISION", color = Color.White, fontSize = 19.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.weight(1f))
            IconButton(onClick = onOpenMenu) { Icon(Icons.Default.Menu, contentDescription = "القائمة", tint = Color.White) }
        }
        if (!online) {
            Surface(color = Color(0xFF3A2020), modifier = Modifier.fillMaxWidth()) {
                Text("الاتصال مطلوب للبحث وتشغيل المحتوى.", color = Color(0xFFFFBABA), fontSize = 12.sp, modifier = Modifier.padding(10.dp))
            }
        }
        if (selectedVideo != null) {
            LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(bottom = 24.dp)) {
                item {
                    Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                        IconButton(onClick = onCloseVideo) { Icon(Icons.Default.ArrowForward, contentDescription = "رجوع", tint = Color.White) }
                        Text(selectedVideo.title, color = Color.White, fontWeight = FontWeight.Bold, maxLines = 1, modifier = Modifier.weight(1f))
                    }
                }
                item { YouTubeEmbed(videoId = selectedVideo.videoId) }
                item {
                    Text(selectedVideo.title, color = Color.White, fontSize = 19.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp))
                    Text(selectedVideo.channel, color = Color(0xFFB5B5B5), fontSize = 12.sp, modifier = Modifier.padding(horizontal = 16.dp))
                }
                if (selectedVideo.description.isNotBlank()) {
                    item { Text(selectedVideo.description, color = Color(0xFFBEBEBE), fontSize = 13.sp, lineHeight = 20.sp, modifier = Modifier.padding(16.dp)) }
                }
                item {
                    val saved = savedVideos.any { it.videoId == selectedVideo.videoId }
                    OutlinedButton(onClick = { onToggleSaved(selectedVideo) }, modifier = Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) {
                        Icon(if (saved) Icons.Default.BookmarkRemove else Icons.Default.BookmarkAdd, contentDescription = null)
                        Spacer(Modifier.width(6.dp))
                        Text(if (saved) "إزالة من قائمتي" else "أضف إلى قائمتي")
                    }
                    Text(
                        if (selectedVideo.embedStatus == "verified") "تم التحقق من قابلية التضمين عبر YouTube Data API؛ الإتاحة الفعلية قد تتغير." else "نتيجة اكتشاف عامة؛ قد يقيّد الناشر التشغيل أو الإتاحة الجغرافية.",
                        color = Color(0xFF999999), fontSize = 11.sp, lineHeight = 16.sp, modifier = Modifier.padding(16.dp)
                    )
                }
            }
        } else {
            LazyColumn(
                Modifier.fillMaxSize(),
                contentPadding = PaddingValues(bottom = 22.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
                item {
                    Column(Modifier.padding(horizontal = 18.dp)) {
                        Surface(shape = RoundedCornerShape(18.dp), color = Color(0xFF241014), modifier = Modifier.fillMaxWidth()) {
                            Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
                                Text("DZ VISION", color = VisionRed, fontSize = 12.sp, fontWeight = FontWeight.ExtraBold)
                                Text("قصص تستحق المشاهدة", color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.ExtraBold)
                                Text("أفلام، وثائقيات، رسوم متحركة وإعلانات سينمائية.", color = Color(0xFFD0D0D0), fontSize = 12.sp)
                                Button(onClick = { query = "وثائقيات عربية"; search(query, "documentary") }, colors = ButtonDefaults.buttonColors(containerColor = VisionRed), shape = RoundedCornerShape(8.dp)) {
                                    Icon(Icons.Default.PlayArrow, contentDescription = null)
                                    Spacer(Modifier.width(5.dp))
                                    Text("اكتشف الآن")
                                }
                            }
                        }
                        Spacer(Modifier.height(12.dp))
                        OutlinedTextField(
                            value = query, onValueChange = { query = it },
                            modifier = Modifier.fillMaxWidth(),
                            placeholder = { Text("ابحث عن فيلم أو مسلسل أو وثائقي...", color = Color(0xFF999999)) },
                            singleLine = true,
                            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                            keyboardActions = KeyboardActions(onSearch = { search(query) }),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedTextColor = Color.White, unfocusedTextColor = Color.White,
                                focusedBorderColor = VisionRed, unfocusedBorderColor = Color(0xFF444444),
                                cursorColor = VisionRed
                            ),
                            trailingIcon = {
                                IconButton(onClick = { search(query) }, enabled = online && !loading) {
                                    Icon(Icons.Default.Search, contentDescription = "بحث", tint = Color.White)
                                }
                            }
                        )
                    }
                }
                item {
                    Column {
                        Text("التصنيفات", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 17.sp, modifier = Modifier.padding(horizontal = 18.dp))
                        Spacer(Modifier.height(9.dp))
                        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(horizontal = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            visionCategories.forEach { item ->
                                val active = category == item.second.first
                                Surface(
                                    shape = CircleShape,
                                    color = if (active) VisionRed else Color(0xFF242424),
                                    modifier = Modifier.clickable { query = item.second.second; search(item.second.second, item.second.first) }
                                ) {
                                    Text(item.first, color = Color.White, fontSize = 12.sp, modifier = Modifier.padding(horizontal = 15.dp, vertical = 10.dp))
                                }
                            }
                        }
                    }
                }
                item {
                    Row(Modifier.fillMaxWidth().padding(horizontal = 18.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text("مختارات البحث", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp, modifier = Modifier.weight(1f))
                        if (loading) CircularProgressIndicator(color = VisionRed, modifier = Modifier.size(19.dp), strokeWidth = 2.dp)
                    }
                }
                if (results.isEmpty()) {
                    item {
                        Surface(shape = RoundedCornerShape(15.dp), color = Color(0xFF171717), modifier = Modifier.fillMaxWidth().padding(horizontal = 18.dp)) {
                            Text(message, color = Color(0xFFB8B8B8), fontSize = 13.sp, lineHeight = 20.sp, modifier = Modifier.padding(18.dp))
                        }
                    }
                } else {
                    item {
                        Text(if (category == "documentary") "وثائقيات مقترحة" else "نتائج البحث", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp, modifier = Modifier.padding(horizontal = 18.dp))
                        Text(message, color = Color(0xFF999999), fontSize = 10.sp, modifier = Modifier.padding(horizontal = 18.dp, vertical = 4.dp))
                        LazyRow(
                            contentPadding = PaddingValues(horizontal = 16.dp),
                            horizontalArrangement = Arrangement.spacedBy(11.dp)
                        ) {
                            items(results, key = { it.videoId }) { video ->
                                VisionPosterCard(video, savedVideos.any { it.videoId == video.videoId }, onSelectVideo)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun VisionPosterCard(video: VisionVideo, saved: Boolean, onClick: (VisionVideo) -> Unit) {
    Column(
        Modifier.width(164.dp).clip(RoundedCornerShape(12.dp))
            .background(Color(0xFF171717)).clickable { onClick(video) }.padding(8.dp),
        verticalArrangement = Arrangement.spacedBy(7.dp)
    ) {
        Box {
            AsyncImage(
                model = video.thumbnail,
                contentDescription = "غلاف ${video.title}",
                modifier = Modifier.fillMaxWidth().height(126.dp).clip(RoundedCornerShape(8.dp))
            )
            Icon(Icons.Default.PlayCircle, contentDescription = "تشغيل", tint = Color.White, modifier = Modifier.align(Alignment.Center).size(34.dp))
        }
        Text(video.title, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 12.sp, maxLines = 2, minLines = 2)
        Text(video.channel.ifBlank { "YouTube" }, color = Color(0xFFAAAAAA), fontSize = 10.sp, maxLines = 1)
        Text(if (saved) "في قائمتك" else "تشغيل داخل DZ VISION", color = Color(0xFF999999), fontSize = 9.sp)
    }
}

@SuppressLint("SetJavaScriptEnabled")
@Composable
private fun YouTubeEmbed(videoId: String) {
    AndroidView(
        modifier = Modifier.fillMaxWidth().height(220.dp),
        factory = { context ->
            WebView(context).apply {
                setBackgroundColor(android.graphics.Color.BLACK)
                settings.javaScriptEnabled = true
                settings.domStorageEnabled = true
                settings.mediaPlaybackRequiresUserGesture = true
                settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                webChromeClient = WebChromeClient()
                webViewClient = WebViewClient()
                loadUrl("https://www.youtube-nocookie.com/embed/$videoId?playsinline=1&rel=0")
            }
        },
        update = { view ->
            val current = "https://www.youtube-nocookie.com/embed/$videoId?playsinline=1&rel=0"
            if (view.url != current) view.loadUrl(current)
        },
        onRelease = { it.stopLoading(); it.destroy() }
    )
}

private fun requestVisionSearch(query: String, category: String): Pair<List<VisionVideo>, String> {
    val encoded = URLEncoder.encode(query, "UTF-8")
    val url = URL("https://dzagent.app/api/dz-vision/search?q=$encoded&category=$category&limit=12")
    val connection = (url.openConnection() as HttpURLConnection).apply {
        requestMethod = "GET"
        connectTimeout = 15000
        readTimeout = 45000
        setRequestProperty("Accept", "application/json")
        setRequestProperty("Cache-Control", "no-store")
    }
    try {
        val status = connection.responseCode
        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val body = stream.bufferedReader(Charsets.UTF_8).use { it.readText() }
        if (status !in 200..299) throw IllegalStateException("HTTP $status")
        val json = JSONObject(body)
        val array = json.optJSONArray("items") ?: JSONArray()
        val items = buildList {
            for (index in 0 until array.length()) {
                val item = array.optJSONObject(index) ?: continue
                val videoId = item.optString("videoId", item.optString("id", ""))
                if (!videoId.matches(Regex("^[A-Za-z0-9_-]{11}$"))) continue
                val title = item.optString("title", "").trim()
                if (title.isBlank()) continue
                add(VisionVideo(
                    id = item.optString("id", videoId),
                    title = title,
                    videoId = videoId,
                    thumbnail = item.optString("thumbnailUrl", "https://i.ytimg.com/vi/$videoId/hqdefault.jpg"),
                    description = item.optString("description", ""),
                    channel = item.optString("channel", ""),
                    duration = item.optInt("duration", 0),
                    views = item.optLong("views", 0),
                    embedStatus = item.optString("embedStatus", "unverified")
                ))
            }
        }
        return items to json.optString("message", if (items.isEmpty()) "لا توجد نتائج حالياً." else "تم العثور على نتائج.")
    } finally { connection.disconnect() }
}

private fun saveVideos(context: Context, key: String, videos: List<VisionVideo>) {
    val array = JSONArray()
    videos.forEach { video ->
        array.put(JSONObject()
            .put("id", video.id).put("title", video.title).put("videoId", video.videoId)
            .put("thumbnail", video.thumbnail).put("description", video.description)
            .put("channel", video.channel).put("duration", video.duration)
            .put("views", video.views).put("embedStatus", video.embedStatus))
    }
    context.getSharedPreferences("dz-agent-library", Context.MODE_PRIVATE).edit().putString(key, array.toString()).apply()
}

private fun loadVideos(context: Context, key: String): List<VisionVideo> {
    val raw = context.getSharedPreferences("dz-agent-library", Context.MODE_PRIVATE).getString(key, "[]") ?: "[]"
    return try {
        val array = JSONArray(raw)
        buildList {
            for (index in 0 until array.length()) {
                val item = array.optJSONObject(index) ?: continue
                add(VisionVideo(
                    id = item.optString("id"), title = item.optString("title"),
                    videoId = item.optString("videoId"), thumbnail = item.optString("thumbnail"),
                    description = item.optString("description"), channel = item.optString("channel"),
                    duration = item.optInt("duration"), views = item.optLong("views"),
                    embedStatus = item.optString("embedStatus", "unverified")
                ))
            }
        }
    } catch (_: Exception) { emptyList() }
}

private fun saveChatHistory(context: Context, lines: List<ChatLine>) {
    val array = JSONArray()
    lines.takeLast(100).forEach { line ->
        array.put(JSONObject().put("role", line.role).put("content", line.content))
    }
    context.getSharedPreferences("dz-agent-library", Context.MODE_PRIVATE).edit().putString("chat-history", array.toString()).apply()
}

private fun loadChatHistory(context: Context): List<ChatLine> {
    val raw = context.getSharedPreferences("dz-agent-library", Context.MODE_PRIVATE).getString("chat-history", "[]") ?: "[]"
    return try {
        val array = JSONArray(raw)
        buildList {
            for (index in 0 until array.length()) {
                val item = array.optJSONObject(index) ?: continue
                val role = item.optString("role")
                val content = item.optString("content")
                if ((role == "user" || role == "assistant") && content.isNotBlank()) add(ChatLine(role, content))
            }
        }
    } catch (_: Exception) { emptyList() }
}
