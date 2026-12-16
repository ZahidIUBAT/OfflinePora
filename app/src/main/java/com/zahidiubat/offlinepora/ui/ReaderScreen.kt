package com.zahidiubat.offlinepora.ui

import android.annotation.SuppressLint
import android.graphics.Bitmap
import android.graphics.Color as AndroidColor
import android.net.Uri
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.material3.TextButton
import androidx.compose.runtime.rememberCoroutineScope
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.core.ChapterInfo
import com.zahidiubat.offlinepora.data.DownloadMode
import com.zahidiubat.offlinepora.data.ReaderServer
import com.zahidiubat.offlinepora.data.Site
import kotlinx.coroutines.launch

/**
 * The lesson reader: the site's original lesson HTML rendered in a WebView whose every request
 * is answered from local storage by [ReaderServer]. The app chrome around it — header, part
 * chips, offline badge — is native Compose.
 */
@Composable
fun ReaderScreen(
    controller: AppController,
    chapter: ChapterInfo,
    startPart: String,
    onBack: () -> Unit,
) {
    val ctx = androidx.compose.ui.platform.LocalContext.current
    val server = remember { ReaderServer(ctx.applicationContext, controller.store) }
    var part by remember { mutableStateOf(startPart) }
    var webView by remember { mutableStateOf<WebView?>(null) }
    var pageLoading by remember { mutableStateOf(true) }
    var pageProgress by remember { mutableFloatStateOf(0f) }
    val parts = remember(chapter.key) { controller.partsFor(chapter.key) }
    val partLabels = remember(chapter.key, controller.searchIndex) {
        controller.searchIndex?.chapters?.firstOrNull { it.key == chapter.key }?.parts?.toMap() ?: emptyMap()
    }
    val installed = controller.installed[chapter.key]
    val lazyState = rememberLazyListState()

    val lessonUrl: String = remember(chapter.key, part) {
        val p = if (part.isBlank()) "intro" else part
        "${Site.SITE_HOST}${chapter.chapterPath}/lesson/$p"
    }

    // Load when the requested part changes.
    LaunchedEffect(lessonUrl, webView) {
        webView?.let { wv ->
            pageLoading = true
            wv.loadUrl(lessonUrl)
        }
    }
    // Keep the chip row scrolled to the active part.
    LaunchedEffect(part, parts) {
        val idx = parts.indexOf(part)
        if (idx >= 0) lazyState.animateScrollToItem(idx)
    }
    androidx.activity.compose.BackHandler(onBack = onBack)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PoraColors.Cream),
    ) {
        // ---- native header: back, chapter title, offline badge ----
        Surface(color = PoraColors.Paper, shadowElevation = 2.dp) {
            Column(modifier = Modifier.statusBarsPadding()) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(start = 4.dp, end = 12.dp, top = 6.dp, bottom = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    IconButton(onClick = onBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "ফিরে যাও", tint = PoraColors.Ink)
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = chapter.title,
                            style = MaterialTheme.typography.titleMedium,
                            color = PoraColors.Ink,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        val label = partLabels[part] ?: part.replace('-', ' ')
                        Text(
                            text = label,
                            style = MaterialTheme.typography.bodySmall,
                            color = PoraColors.Ink2,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                    if (installed != null) {
                        Row(
                            modifier = Modifier
                                .clip(RoundedCornerShape(999.dp))
                                .background(PoraColors.LeafSoft)
                                .padding(horizontal = 10.dp, vertical = 5.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Icon(
                                Icons.Filled.DownloadDone,
                                contentDescription = null,
                                tint = PoraColors.Leaf,
                                modifier = Modifier.size(15.dp),
                            )
                            Spacer(Modifier.width(4.dp))
                            Text(
                                text = if (installed.mode == DownloadMode.VIDEO) "ভিডিও সহ" else "ভিডিও ছাড়া",
                                style = MaterialTheme.typography.labelSmall,
                                color = PoraColors.Leaf,
                            )
                        }
                    }
                }
                // thin loading bar
                if (pageLoading) {
                    androidx.compose.material3.LinearProgressIndicator(
                        progress = { if (pageProgress > 0f) pageProgress else 0.15f },
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(2.dp),
                        color = PoraColors.Accent,
                        trackColor = PoraColors.PaperDeep,
                    )
                }
            }
        }

        // ---- part chips (native navigation between lesson pages) ----
        if (parts.size > 1) {
            LazyRow(
                state = lazyState,
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 8.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .background(PoraColors.Paper),
            ) {
                itemsIndexed(parts, key = { _, p -> p }) { idx, p ->
                    val selected = p == part
                    val isDone = installed?.files?.containsKey("lesson/$p") == true
                    val label = partLabels[p] ?: p.replace('-', ' ')
                    val bg = if (selected) PoraColors.Ink else PoraColors.PaperDeep
                    val fg = if (selected) Color.White else PoraColors.Ink2
                    Row(
                        modifier = Modifier
                            .padding(end = 8.dp)
                            .clip(RoundedCornerShape(999.dp))
                            .background(bg)
                            .clickable { if (p != part) part = p }
                            .padding(horizontal = 13.dp, vertical = 8.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        if (isDone) {
                            Icon(
                                Icons.Filled.CheckCircle,
                                contentDescription = null,
                                tint = if (selected) Color(0xFF8FE3B0) else PoraColors.Leaf,
                                modifier = Modifier.size(14.dp),
                            )
                            Spacer(Modifier.width(5.dp))
                        }
                        Text(
                            text = label,
                            style = MaterialTheme.typography.labelMedium,
                            color = fg,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }

        // ---- the lesson WebView ----
        Box(modifier = Modifier.weight(1f)) {
            AndroidView(
                modifier = Modifier.fillMaxSize(),
                factory = { context ->
                    WebView(context).apply {
                        setBackgroundColor(AndroidColor.parseColor("#FBF4E6"))
                        settings.javaScriptEnabled = true
                        settings.domStorageEnabled = true
                        settings.databaseEnabled = true
                        settings.allowFileAccess = false
                        settings.allowContentAccess = false
                        settings.mediaPlaybackRequiresUserGesture = false
                        settings.javaScriptCanOpenWindowsAutomatically = false
                        settings.setSupportMultipleWindows(false)
                        settings.cacheMode = android.webkit.WebSettings.LOAD_DEFAULT
                        settings.textZoom = 100
                        settings.setSupportZoom(false)
                        webViewClient = object : WebViewClient() {
                            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse {
                                val uri = request.url
                                val local = server.intercept(uri)
                                if (local != null) return local
                                // Anything the site would fetch from another host (analytics, beacon,
                                // DO Spaces video gallery, Google Fonts files …) never leaves the device.
                                return BlockedResponse()
                            }

                            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                                val uri = request.url
                                val host = uri.host?.lowercase() ?: return true
                                val path = uri.path ?: ""
                                if (host !in SitePathsHosts) return true
                                // Links back to the site's own shelf/home end the reading session.
                                if (path == "/" || path == "/en" || path == "/en/" || path == "/offline") {
                                    onBack()
                                    return true
                                }
                                val m = Regex("^/book/(class-\\d+/[a-z0-9-]+/section-\\d+/[a-z0-9-]+)/lesson/([^/]+)$").matchEntire(path)
                                if (m != null) {
                                    val key = m.groupValues[1]
                                    val p = m.groupValues[2]
                                    if (key == chapter.key) {
                                        if (p != part) part = p
                                        return true // we load it ourselves via the LaunchedEffect
                                    }
                                    return true // other chapters are opened from the native book screen
                                }
                                return true
                            }

                            override fun onPageStarted(view: WebView, url: String?, favicon: Bitmap?) {
                                pageLoading = true
                            }

                            override fun onPageFinished(view: WebView, url: String?) {
                                pageLoading = false
                            }
                        }
                        webChromeClient = object : android.webkit.WebChromeClient() {
                            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                                pageProgress = newProgress / 100f
                            }
                        }
                        webView = this
                    }
                },
                update = { wv -> webView = wv },
            )
            AnimatedVisibility(
                visible = pageLoading,
                enter = fadeIn(tween(150)),
                exit = fadeOut(tween(250)),
                modifier = Modifier.fillMaxSize(),
            ) {
                Box(
                    modifier = Modifier
                        .fillMaxSize()
                        .background(PoraColors.Cream),
                    contentAlignment = Alignment.Center,
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        CircularProgressIndicator(color = PoraColors.Accent, strokeWidth = 3.dp)
                        Spacer(Modifier.height(12.dp))
                        Text("পাতা খুলছি…", style = MaterialTheme.typography.bodyMedium, color = PoraColors.Ink2)
                    }
                }
            }
        }

        // ---- bottom pager: previous / next part ----
        val idx = parts.indexOf(part)
        val prev = if (idx > 0) parts[idx - 1] else null
        val next = if (idx >= 0 && idx < parts.size - 1) parts[idx + 1] else null
        if (prev != null || next != null) {
            Surface(color = PoraColors.Paper, shadowElevation = 6.dp) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .navigationBarsPadding()
                        .padding(horizontal = 12.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    if (prev != null) {
                        FilledTonalButton(
                            onClick = { part = prev },
                            colors = ButtonDefaults.filledTonalButtonColors(
                                containerColor = PoraColors.PaperDeep,
                                contentColor = PoraColors.Ink,
                            ),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                        ) {
                            Icon(Icons.AutoMirrored.Filled.ArrowBack, null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("আগের অংশ", style = MaterialTheme.typography.labelMedium)
                        }
                    }
                    Spacer(Modifier.weight(1f))
                    Text(
                        text = if (idx >= 0) "${toBn(idx + 1)} / ${toBn(parts.size)}" else "",
                        style = MaterialTheme.typography.labelMedium,
                        color = PoraColors.Ink3,
                    )
                    Spacer(Modifier.weight(1f))
                    if (next != null) {
                        Button(
                            onClick = { part = next },
                            colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Ink, contentColor = Color.White),
                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                        ) {
                            Text("পরের অংশ", style = MaterialTheme.typography.labelMedium)
                            Spacer(Modifier.width(4.dp))
                            Icon(Icons.AutoMirrored.Filled.KeyboardArrowRight, null, modifier = Modifier.size(16.dp))
                        }
                    }
                }
            }
        }
    }

    DisposableEffect(Unit) {
        onDispose {
            try {
                webView?.stopLoading()
                webView?.destroy()
            } catch (_: Exception) {
            }
        }
    }
}

private val SitePathsHosts = setOf("porashona.bd", "www.porashona.bd", "cdn.porashona.bd")

private fun BlockedResponse(): WebResourceResponse =
    WebResourceResponse("text/plain", "utf-8", java.io.ByteArrayInputStream(ByteArray(0))).apply {
        setResponseHeaders(mapOf("Access-Control-Allow-Origin" to "*"))
    }
