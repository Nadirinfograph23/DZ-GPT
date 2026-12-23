package com.nadirinfograph.dzagent

import android.content.Context
import android.net.ConnectivityManager
import android.net.NetworkCapabilities
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

private val AppBg = Color(0xFF0C1118)
private val Panel = Color(0xFF151D27)
private val Panel2 = Color(0xFF1B2633)
private val Accent = Color(0xFF35B6D5)
private val TextMain = Color(0xFFF4F7FA)
private val TextMuted = Color(0xFF9AA8B7)
private val VisionRed = Color(0xFFE50914)

class ComposeActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.statusBarColor = android.graphics.Color.rgb(12, 17, 24)
        window.navigationBarColor = android.graphics.Color.rgb(12, 17, 24)
        setContent {
            MaterialTheme(
                colorScheme = darkColorScheme(
                    primary = Accent,
                    background = AppBg,
                    surface = Panel,
                    onBackground = TextMain,
                    onSurface = TextMain
                )
            ) {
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

@Composable
private fun AgentApp(isOnline: () -> Boolean) {
    var tab by remember { mutableStateOf(AppTab.HOME) }
    var online by remember { mutableStateOf(isOnline()) }
    LaunchedEffect(Unit) {
        while (true) {
            online = isOnline()
            kotlinx.coroutines.delay(2500)
        }
    }
    Scaffold(
        containerColor = AppBg,
        topBar = {
            Row(
                modifier = Modifier.fillMaxWidth().background(AppBg).padding(horizontal = 18.dp, vertical = 14.dp),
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
                AppTab.HOME -> HomeScreen(onChat = { tab = AppTab.CHAT }, onTools = { tab = AppTab.TOOLS }, onVision = { tab = AppTab.VISION })
                AppTab.CHAT -> ChatScreen(online)
                AppTab.TOOLS -> ToolsScreen()
                AppTab.LIBRARY -> LibraryScreen()
                AppTab.VISION -> VisionScreen()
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
                shape = RoundedCornerShape(22.dp),
                color = Panel2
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
private fun ChatScreen(online: Boolean) {
    val lines = remember { mutableStateListOf<ChatLine>() }
    var draft by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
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
        Row(
            Modifier.fillMaxWidth().background(Panel).padding(10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            BasicTextField(
                value = draft,
                onValueChange = { draft = it; error = null },
                modifier = Modifier.weight(1f).padding(horizontal = 12.dp, vertical = 13.dp),
                textStyle = androidx.compose.ui.text.TextStyle(color = TextMain, fontSize = 14.sp),
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Send),
                keyboardActions = KeyboardActions(onSend = {
                    if (draft.isNotBlank() && !busy && online) {
                        val prompt = draft.trim()
                        draft = ""
                        lines.add(ChatLine("user", prompt))
                        busy = true
                        scope.launch {
                            try {
                                val answer = withContext(Dispatchers.IO) { requestDzAgent(lines.toList()) }
                                lines.add(ChatLine("assistant", answer))
                            } catch (e: Exception) {
                                error = "تعذر الحصول على الرد. تحقق من الاتصال وحاول مجدداً."
                            } finally { busy = false }
                        }
                    }
                }),
                decorationBox = { inner ->
                    if (draft.isEmpty()) Text("اكتب رسالتك هنا...", color = TextMuted, fontSize = 14.sp)
                    inner()
                }
            )
            IconButton(
                onClick = {
                    if (draft.isNotBlank() && !busy && online) {
                        val prompt = draft.trim()
                        draft = ""
                        lines.add(ChatLine("user", prompt))
                        busy = true
                        scope.launch {
                            try {
                                val answer = withContext(Dispatchers.IO) { requestDzAgent(lines.toList()) }
                                lines.add(ChatLine("assistant", answer))
                            } catch (e: Exception) {
                                error = "تعذر الحصول على الرد. تحقق من الاتصال وحاول مجدداً."
                            } finally { busy = false }
                        }
                    }
                },
                enabled = draft.isNotBlank() && !busy && online
            ) {
                Icon(Icons.Default.Send, contentDescription = "إرسال", tint = if (draft.isNotBlank() && online) Accent else TextMuted)
            }
        }
    }
}

private fun requestDzAgent(history: List<ChatLine>): String {
    val url = URL("https://dzagent.app/api/dz-agent-chat")
    val connection = (url.openConnection() as HttpURLConnection).apply {
        requestMethod = "POST"
        connectTimeout = 20000
        readTimeout = 90000
        doOutput = true
        setRequestProperty("Content-Type", "application/json; charset=utf-8")
        setRequestProperty("Cache-Control", "no-store")
    }
    try {
        val messages = JSONArray()
        history.forEach { line ->
            messages.put(JSONObject().put("role", line.role).put("content", line.content))
        }
        val payload = JSONObject().put("messages", messages).toString()
        connection.outputStream.use { it.write(payload.toByteArray(Charsets.UTF_8)) }
        val status = connection.responseCode
        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val body = stream.bufferedReader(Charsets.UTF_8).use { it.readText() }
        if (status !in 200..299) throw IllegalStateException("HTTP " + status + ": " + body.take(200))
        val content = JSONObject(body).optString("content", "").trim()
        if (content.isBlank()) throw IllegalStateException("Empty response")
        return content
    } finally {
        connection.disconnect()
    }
}

@Composable
private fun ToolsScreen() {
    val tools = listOf(
        Triple("البحث الذكي", "العثور على المعلومات والمصادر", Icons.Default.Search),
        Triple("الطقس والوقت", "معلومات آنية حسب الموقع", Icons.Default.WbSunny),
        Triple("الرياضة", "متابعة النتائج والمباريات", Icons.Default.SportsSoccer),
        Triple("الخرائط", "الأماكن والخدمات القريبة", Icons.Default.Map),
        Triple("الصور والوسائط", "أدوات إنشاء ومعالجة المحتوى", Icons.Default.Image),
        Triple("التعلّم", "الشروحات والوثائق", Icons.Default.School)
    )
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item {
            Text("الأدوات والخدمات", color = TextMain, fontSize = 24.sp, fontWeight = FontWeight.Bold)
            Text("واجهة منظمة للوصول إلى قدرات DZ AGENT.", color = TextMuted, fontSize = 13.sp)
            Spacer(Modifier.height(10.dp))
        }
        items(tools) { tool ->
            Surface(shape = RoundedCornerShape(16.dp), color = Panel, modifier = Modifier.fillMaxWidth()) {
                Row(Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(tool.third, contentDescription = null, tint = Accent, modifier = Modifier.size(26.dp))
                    Spacer(Modifier.width(14.dp))
                    Column(Modifier.weight(1f)) {
                        Text(tool.first, color = TextMain, fontWeight = FontWeight.SemiBold)
                        Text(tool.second, color = TextMuted, fontSize = 12.sp)
                    }
                    Icon(Icons.Default.ChevronLeft, contentDescription = null, tint = TextMuted)
                }
            }
        }
    }
}

@Composable
private fun LibraryScreen() {
    Column(Modifier.fillMaxSize().padding(24.dp), verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally) {
        Icon(Icons.Default.Bookmarks, contentDescription = null, tint = Accent, modifier = Modifier.size(42.dp))
        Spacer(Modifier.height(12.dp))
        Text("المحفوظات", color = TextMain, fontWeight = FontWeight.Bold, fontSize = 22.sp)
        Text("ستظهر هنا محادثاتك وعناصرك المحفوظة بعد ربط المزامنة الآمنة.", color = TextMuted, fontSize = 13.sp)
    }
}

@Composable
private fun VisionScreen() {
    val categories = listOf("أفلام", "مسلسلات", "وثائقيات", "أنمي", "كرتون")
    Column(Modifier.fillMaxSize().background(Color(0xFF080808))) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("DZ", color = VisionRed, fontSize = 27.sp, fontWeight = FontWeight.Black)
            Spacer(Modifier.width(5.dp))
            Text("VISION", color = Color.White, fontSize = 18.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.weight(1f))
            Icon(Icons.Default.Search, contentDescription = "بحث", tint = Color.White)
        }
        LazyColumn(contentPadding = PaddingValues(bottom = 24.dp)) {
            item {
                Box(Modifier.fillMaxWidth().height(220.dp).background(Color(0xFF241014)).padding(20.dp), contentAlignment = Alignment.BottomStart) {
                    Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
                        Text("عالم من المشاهدة", color = Color.White, fontSize = 25.sp, fontWeight = FontWeight.ExtraBold)
                        Text("اكتشف محتوى DZ VISION", color = Color(0xFFD2D2D2), fontSize = 13.sp)
                        Button(onClick = {}, colors = ButtonDefaults.buttonColors(containerColor = VisionRed), shape = RoundedCornerShape(8.dp)) {
                            Icon(Icons.Default.PlayArrow, contentDescription = null)
                            Spacer(Modifier.width(6.dp))
                            Text("استكشف")
                        }
                    }
                }
            }
            item { Row(Modifier.padding(start = 16.dp, top = 18.dp, bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                categories.forEach { category ->
                    Surface(shape = CircleShape, color = Color(0xFF242424)) {
                        Text(category, color = Color.White, fontSize = 11.sp, modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp))
                    }
                }
            } }
            item {
                Text("أقسام DZ VISION", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp, modifier = Modifier.padding(horizontal = 18.dp, vertical = 8.dp))
            }
            item {
                Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    VisionTile("السينما", "أفلام وإعلانات", Modifier.weight(1f))
                    VisionTile("الوثائقيات", "اكتشف العالم", Modifier.weight(1f))
                }
            }
            item {
                Text("واجهة العرض هذه هي أساس تصميم DZ VISION؛ سيُربط كتالوج الموقع وقوائم التشغيل في مرحلة تكامل المحتوى.", color = Color(0xFFAAAAAA), fontSize = 11.sp, lineHeight = 17.sp, modifier = Modifier.padding(18.dp))
            }
        }
    }
}

@Composable
private fun VisionTile(title: String, subtitle: String, modifier: Modifier) {
    Column(modifier.height(116.dp).clip(RoundedCornerShape(12.dp)).background(Color(0xFF1A1A1A)).padding(13.dp), verticalArrangement = Arrangement.Bottom) {
        Text(title, color = Color.White, fontWeight = FontWeight.Bold)
        Text(subtitle, color = Color(0xFFAAAAAA), fontSize = 11.sp)
    }
}
