package com.zahidiubat.offlinepora.ui

import android.annotation.SuppressLint
import android.graphics.Bitmap
import android.graphics.Color as AndroidColor
import android.webkit.RenderProcessGoneDetail
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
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
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.KeyboardArrowRight
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilledTonalButton
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.core.ChapterInfo
import com.zahidiubat.offlinepora.core.digits
import com.zahidiubat.offlinepora.core.tr
import com.zahidiubat.offlinepora.data.ReaderServer
import com.zahidiubat.offlinepora.data.Site
import kotlinx.coroutines.delay

/** How long a page may take to finish loading before the reader stops waiting and offers a retry. */
private const val LOAD_TIMEOUT_MS = 15_000L

/**
 * The lesson reader: the site's original lesson HTML rendered in a WebView whose every request
 * is answered from local storage by [ReaderServer]. The app chrome around it — header, part
 * chips, offline badge, part pager — is native Compose.
 *
 * Reading is offline-only: a part that is not on the phone shows a native panel that offers to
 * download (or re-download) the chapter instead of an empty page. Every load either finishes
 * or ends in a visible error with a retry — the spinner can never spin forever.
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun ReaderScreen(
    controller: AppController,
    chapter: ChapterInfo,
    startPart: String,
    onBack: () -> Unit,
) {
    val ctx = androidx.compose.ui.platform.LocalContext.current
    val server = remember { ReaderServer(ctx.applicationContext, controller.store) }
    var part by remember { mutableStateOf(startPart.ifBlank { "intro" }) }
    var webView by remember { mutableStateOf<WebView?>(null) }
    var webGen by remember { mutableIntStateOf(0) } // bumped to replace a crashed WebView renderer
    var pageLoading by remember { mutableStateOf(true) }
    var pageProgress by remember { mutableFloatStateOf(0f) }
    var loadError by remember { mutableStateOf<String?>(null) }
    var rendererDead by remember { mutableStateOf(false) }
    var reloadTick by remember { mutableIntStateOf(0) }
    val parts = remember(chapter.key, controller.catalog) { controller.partsFor(chapter.key) }
    val partLabels = remember(chapter.key, controller.searchIndex) {
        controller.searchIndex?.chapters?.firstOrNull { it.key == chapter.key }?.parts?.toMap() ?: emptyMap()
    }
    val installed = controller.installed[chapter.key]
    val progress = controller.progress[chapter.key]
    val lazyState = rememberLazyListState()

    val partSlug = if (part.isBlank()) "intro" else part
    val lessonUrl: String = remember(chapter.key, partSlug) {
        "${Site.SITE_HOST}${chapter.chapterPath}/lesson/$partSlug"
    }
    // Is this exact part on the phone? (A chapter can be installed without every part if an
    // older app version skipped files it could not fetch.)
    val partOnDisk = remember(installed, partSlug) {
        controller.store.file(chapter.key, "lesson/$partSlug").let { it.exists() && it.isFile && it.length() > 0 }
    }

    // Load the page when the requested part (or the WebView) changes, or when the user retries.
    LaunchedEffect(lessonUrl, webView, reloadTick, partOnDisk, webGen) {
        val wv = webView ?: return@LaunchedEffect
        if (!partOnDisk) return@LaunchedEffect
        pageLoading = true
        pageProgress = 0f
        loadError = null
        wv.loadUrl(lessonUrl)
    }
    // Watchdog: if onPageFinished has not fired in time, stop the spinner and show a retry.
    LaunchedEffect(lessonUrl, webView, reloadTick, pageLoading) {
        if (!pageLoading) return@LaunchedEffect
        delay(LOAD_TIMEOUT_MS)
        if (pageLoading) {
            pageLoading = false
            loadError = tr(
                "পাতাটি খুলতে অনেক সময় নিচ্ছে। আবার চেষ্টা করো।",
                "This page is taking too long to open. Try again.",
            )
        }
    }
    // If the requested part is no longer in the chapter's part list (e.g. the site renamed it),
    // fall back to the first part so the pager and chips still work.
    LaunchedEffect(parts) {
        if (parts.isNotEmpty() && part !in parts) part = parts.first()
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
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = tr("ফিরে যাও", "Go back"), tint = PoraColors.Ink)
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = chapter.title,
                            style = MaterialTheme.typography.titleMedium,
                            color = PoraColors.Ink,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        val label = partLabels[part] ?: partSlug.replace('-', ' ')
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
                                text = modeLabel(installed.mode),
                                style = MaterialTheme.typography.labelSmall,
                                color = PoraColors.Leaf,
                            )
                        }
                    }
                }
                // thin loading bar
                if (pageLoading && partOnDisk) {
                    LinearProgressIndicator(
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

        // ---- the lesson WebView / not-downloaded panel / error panel ----
        Box(modifier = Modifier.weight(1f)) {
            if (installed == null || !partOnDisk) {
                // Offline-only reading: the part is not on the phone. Offer to fetch it.
                NotDownloadedPanel(
                    chapterInstalled = installed != null,
                    progressFraction = progress?.fraction,
                    error = controller.errors[chapter.key],
                    onDownload = {
                        // Re-downloading an installed chapter must really fetch everything again:
                        // that is how a missing part gets filled in.
                        val mode = installed?.mode ?: controller.defaultMode
                        controller.enqueue(listOf(chapter.key), mode, force = installed != null)
                    },
                )
            } else {
                key(webGen) {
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
                                        loadError = null
                                        rendererDead = false
                                    }

                                    override fun onPageFinished(view: WebView, url: String?) {
                                        pageLoading = false
                                        // A page that finished after the watchdog gave up is fine after all.
                                        loadError = null
                                    }

                                    override fun onReceivedError(view: WebView, request: WebResourceRequest, error: WebResourceError) {
                                        if (!request.isForMainFrame) return
                                        pageLoading = false
                                        loadError = tr(
                                            "পাতাটি খোলা গেল না। আবার চেষ্টা করো।",
                                            "This page could not be opened. Try again.",
                                        )
                                    }

                                    override fun onReceivedHttpError(view: WebView, request: WebResourceRequest, errorResponse: WebResourceResponse) {
                                        if (!request.isForMainFrame) return
                                        if (errorResponse.statusCode < 400) return
                                        pageLoading = false
                                        loadError = tr(
                                            "পাতাটি খোলা গেল না (${errorResponse.statusCode})। আবার চেষ্টা করো।",
                                            "This page could not be opened (${errorResponse.statusCode}). Try again.",
                                        )
                                    }

                                    override fun onRenderProcessGone(view: WebView, detail: RenderProcessGoneDetail): Boolean {
                                        // The renderer died (low memory): replace the WebView instead of crashing.
                                        pageLoading = false
                                        rendererDead = true
                                        loadError = tr(
                                            "পাতাটি দেখাতে সমস্যা হয়েছে। আবার চেষ্টা করো।",
                                            "Something went wrong showing this page. Try again.",
                                        )
                                        return true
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
                        update = { /* the WebView instance is stable for this key */ },
                    )
                }
                val error = loadError
                if (error != null) {
                    LoadErrorPanel(
                        message = error,
                        onRetry = {
                            if (rendererDead) {
                                // A dead renderer can only be replaced with a brand-new WebView.
                                webView?.let { try { it.destroy() } catch (_: Exception) {} }
                                webView = null
                                webGen++
                            } else {
                                reloadTick++
                            }
                        },
                        onBack = onBack,
                    )
                } else if (pageLoading) {
                    Box(
                        modifier = Modifier
                            .fillMaxSize()
                            .background(PoraColors.Cream),
                        contentAlignment = Alignment.Center,
                    ) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            CircularProgressIndicator(color = PoraColors.Accent, strokeWidth = 3.dp)
                            Spacer(Modifier.height(12.dp))
                            Text(tr("পাতা খুলছি…", "Opening page…"), style = MaterialTheme.typography.bodyMedium, color = PoraColors.Ink2)
                        }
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
                            Text(tr("আগের অংশ", "Previous"), style = MaterialTheme.typography.labelMedium)
                        }
                    }
                    Spacer(Modifier.weight(1f))
                    Text(
                        text = if (idx >= 0) "${digits(idx + 1)} / ${digits(parts.size)}" else "",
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
                            Text(tr("পরের অংশ", "Next"), style = MaterialTheme.typography.labelMedium)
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

@Composable
private fun NotDownloadedPanel(
    chapterInstalled: Boolean,
    progressFraction: Float?,
    error: String?,
    onDownload: () -> Unit,
) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(PoraColors.Cream)
            .padding(24.dp),
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Icons.Filled.Download, null, tint = PoraColors.AccentDeep, modifier = Modifier.size(42.dp))
            Spacer(Modifier.height(12.dp))
            Text(
                text = if (chapterInstalled) {
                    tr("এই অংশটি এখনো নামানো হয়নি", "This part is not downloaded yet")
                } else {
                    tr("অধ্যায়টি এখনো নামানো হয়নি", "This chapter is not downloaded yet")
                },
                style = MaterialTheme.typography.titleMedium,
                color = PoraColors.Ink,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(6.dp))
            Text(
                text = if (progressFraction != null) {
                    tr(
                        "নামছে… ${digits((progressFraction * 100).toInt())}%",
                        "Downloading… ${digits((progressFraction * 100).toInt())}%",
                    )
                } else if (chapterInstalled) {
                    tr(
                        "অধ্যায়টি আবার নামালে বাকি অংশগুলোও পাওয়া যাবে।",
                        "Download the chapter again to get the missing parts.",
                    )
                } else {
                    tr(
                        "পড়ার জন্য অধ্যায়টি ফোনে নামাতে হবে — তারপর ইন্টারনেট ছাড়াই পড়া যাবে।",
                        "Download the chapter to the phone once, then it reads without internet.",
                    )
                },
                style = MaterialTheme.typography.bodyMedium,
                color = PoraColors.Ink2,
                textAlign = TextAlign.Center,
            )
            if (error != null && progressFraction == null) {
                Spacer(Modifier.height(8.dp))
                Text(
                    text = error,
                    style = MaterialTheme.typography.bodySmall,
                    color = PoraColors.Red,
                    textAlign = TextAlign.Center,
                )
            }
            Spacer(Modifier.height(16.dp))
            if (progressFraction == null) {
                Button(
                    onClick = onDownload,
                    colors = ButtonDefaults.buttonColors(containerColor = PoraColors.AccentDeep, contentColor = Color.White),
                ) {
                    Icon(Icons.Filled.Download, null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(6.dp))
                    Text(if (chapterInstalled) tr("অধ্যায়টি আবার নামাও", "Download the chapter again") else tr("অধ্যায় নামাও", "Download chapter"))
                }
            } else {
                LinearProgressIndicator(
                    progress = { progressFraction },
                    modifier = Modifier
                        .fillMaxWidth(0.7f)
                        .height(6.dp)
                        .clip(RoundedCornerShape(999.dp)),
                    color = PoraColors.Accent,
                    trackColor = PoraColors.PaperDeep,
                )
            }
        }
    }
}

@Composable
private fun LoadErrorPanel(message: String, onRetry: () -> Unit, onBack: () -> Unit) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(PoraColors.Cream)
            .padding(24.dp),
        contentAlignment = Alignment.Center,
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(Icons.Filled.Warning, null, tint = PoraColors.Red, modifier = Modifier.size(40.dp))
            Spacer(Modifier.height(10.dp))
            Text(
                text = message,
                style = MaterialTheme.typography.bodyLarge,
                color = PoraColors.Ink,
                textAlign = TextAlign.Center,
            )
            Spacer(Modifier.height(16.dp))
            Row(horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(8.dp)) {
                TextButton(onClick = onBack) { Text(tr("ফিরে যাও", "Go back")) }
                Button(
                    onClick = onRetry,
                    colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Ink, contentColor = Color.White),
                ) {
                    Icon(Icons.Filled.Refresh, null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(5.dp))
                    Text(tr("আবার চেষ্টা করো", "Try again"))
                }
            }
        }
    }
}

private val SitePathsHosts = setOf("porashona.bd", "www.porashona.bd", "cdn.porashona.bd")

private fun BlockedResponse(): WebResourceResponse =
    WebResourceResponse("text/plain", "utf-8", java.io.ByteArrayInputStream(ByteArray(0))).apply {
        setResponseHeaders(mapOf("Access-Control-Allow-Origin" to "*"))
    }
