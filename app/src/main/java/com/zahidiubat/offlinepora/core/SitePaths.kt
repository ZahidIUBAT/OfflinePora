package com.zahidiubat.offlinepora.core

import java.net.URI

/** Result of resolving a reference found in a lesson file. */
sealed interface Ref {
    /** A path on the site, always starting with '/' and without query/fragment. */
    data class Site(val path: String) : Ref

    /** A reference on another host (Google Fonts, jsDelivr, analytics …). */
    data class External(val host: String, val url: String) : Ref

    /** Nothing we need to look at (data:, mailto:, fragment, javascript:, …). */
    data object Ignore : Ref
}

/**
 * Pure path helpers for the porashona.bd site tree. No Android dependencies so the
 * rules can be unit-tested on the JVM.
 */
object SitePaths {
    val OFFLINE_HOSTS = setOf("porashona.bd", "www.porashona.bd", "cdn.porashona.bd")

    /** Paths the offline reader never needs to download (analytics, PWA chrome, site search, account). */
    private val CHROME_PATHS = setOf(
        "/shared/js/search.js",
        "/shared/js/pwa.js",
        "/shared/js/site-header.js",
        "/shared/js/webmcp.js",
        "/shared/css/site-header.css",
        "/sw.js",
    )

    private val CHROME_PREFIXES = listOf("/account/", "/api/")

    private val CHROME_SUFFIXES = listOf("video-prompt.js", "claude-bridge-ui.js", "/5e.json")

    /** Extensions that are page chrome / metadata rather than lesson content. */
    private val SKIP_EXT = listOf(".webmanifest")

    /** Resolve a raw reference found inside the resource at [fromPath]. */
    fun resolve(fromPath: String, rawRef: String): Ref {
        val ref = rawRef.trim()
        if (ref.isEmpty()) return Ref.Ignore
        if (ref.startsWith("#")) return Ref.Ignore
        if (ref.startsWith("data:") || ref.startsWith("mailto:") ||
            ref.startsWith("javascript:") || ref.startsWith("blob:") ||
            ref.startsWith("tel:") || ref.startsWith("about:")
        ) return Ref.Ignore
        if (ref.contains("\${")) return Ref.Ignore

        if (ref.startsWith("//")) {
            val host = ref.removePrefix("//").substringBefore('/').lowercase()
            return if (host in OFFLINE_HOSTS) Ref.Site(normalize("/" + ref.removePrefix("//").substringAfter('/', ""))) else Ref.External(host, "https:$ref")
        }
        if (ref.startsWith("http://") || ref.startsWith("https://")) {
            val uri = try {
                URI(ref)
            } catch (e: Exception) {
                return Ref.Ignore
            }
            val host = (uri.host ?: "").lowercase()
            if (host in OFFLINE_HOSTS) {
                return Ref.Site(normalize(uri.path ?: "/"))
            }
            return Ref.External(host, ref)
        }
        if (ref.startsWith("/")) {
            return Ref.Site(normalize(ref))
        }
        // relative reference: resolve against the directory of fromPath
        val baseDir = if (fromPath.endsWith("/")) fromPath else fromPath.substringBeforeLast('/', "") + "/"
        return Ref.Site(join(baseDir, ref))
    }

    /** Join [rel] onto directory path [baseDir] (both unescaped site paths), normalising . and .. segments. */
    fun join(baseDir: String, rel: String): String {
        val relPath = rel.substringBefore('#').substringBefore('?')
        val stack = ArrayDeque<String>()
        baseDir.split('/').forEach { if (it.isNotEmpty()) stack.addLast(it) }
        relPath.split('/').forEach { seg ->
            when (seg) {
                "", "." -> {}
                ".." -> if (stack.isNotEmpty()) stack.removeLast()
                else -> stack.addLast(seg)
            }
        }
        return "/" + stack.joinToString("/")
    }

    /** Normalise a site absolute path: strip query/fragment, collapse . / .., guarantee leading '/'. */
    fun normalize(path: String): String {
        val clean = path.substringBefore('#').substringBefore('?')
        return join("/", clean)
    }

    /** True when the reference is page chrome the offline reader does not need to download. */
    fun isChrome(path: String): Boolean {
        if (path in CHROME_PATHS) return true
        if (CHROME_PREFIXES.any { path.startsWith(it) }) return true
        if (CHROME_SUFFIXES.any { path.endsWith(it) }) return true
        if (SKIP_EXT.any { path.endsWith(it) }) return true
        return false
    }

    /** Chapter directory for a site path like /book/class-6/math/section-1/slug/lesson/intro → book/class-6/math/section-1/slug-lesson part. */
    fun chapterPart(path: String): Pair<String, String>? {
        val m = Regex("^/book/(class-\\d+/[a-z0-9-]+/section-\\d+/[a-z0-9-]+)/lesson/([^/]+)$").matchEntire(path) ?: return null
        return m.groupValues[1] to m.groupValues[2]
    }

    fun isValidChapterKey(key: String): Boolean =
        Regex("^class-\\d+/[a-z0-9-]+/section-\\d+/[a-z0-9-]+$").matches(key)

    /** Is [path] a media file that "without video" mode skips? */
    fun isMedia(path: String): Boolean {
        val low = path.lowercase()
        return low.endsWith(".m4a") || low.endsWith(".mp3") || low.endsWith(".ogg") ||
            low.endsWith(".wav") || low.endsWith(".mp4") || low.endsWith(".webm")
    }

    fun extension(path: String): String {
        val name = path.substringAfterLast('/')
        val i = name.lastIndexOf('.')
        return if (i >= 0) name.substring(i + 1).lowercase() else ""
    }

    /**
     * True when [path] is one of the site's lesson pages. Lesson pages live at
     * `/book/<chapter>/lesson/<part>` and — unlike every other file on the site — have **no
     * file extension**. (The server sends them as `text/html`; our offline server has to
     * do the same or WebView refuses to render them and the reader's loading spinner
     * never stops.)
     */
    fun isLessonPage(path: String): Boolean =
        path.contains("/lesson/") && extension(path).isEmpty() && !path.endsWith("/")

    /** MIME type for a site path, including the extensionless lesson pages. */
    fun mimeOfSitePath(path: String): String =
        if (isLessonPage(path)) "text/html" else mimeOf(path)

    fun mimeOf(path: String): String = when (extension(path)) {
        "html", "htm" -> "text/html"
        "js", "mjs" -> "text/javascript"
        "css" -> "text/css"
        "json" -> "application/json"
        "webmanifest" -> "application/manifest+json"
        "svg" -> "image/svg+xml"
        "png" -> "image/png"
        "jpg", "jpeg" -> "image/jpeg"
        "webp" -> "image/webp"
        "gif" -> "image/gif"
        "ico" -> "image/x-icon"
        "woff" -> "font/woff"
        "woff2" -> "font/woff2"
        "ttf" -> "font/ttf"
        "m4a", "aac" -> "audio/mp4"
        "mp3" -> "audio/mpeg"
        "ogg" -> "audio/ogg"
        "wav" -> "audio/wav"
        "mp4" -> "video/mp4"
        "webm" -> "video/webm"
        "vtt" -> "text/vtt"
        "glb" -> "model/gltf-binary"
        "gltf" -> "model/gltf+json"
        "txt" -> "text/plain"
        else -> "application/octet-stream"
    }
}
