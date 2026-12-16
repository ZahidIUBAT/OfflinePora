package com.zahidiubat.offlinepora.data

import android.content.Context
import android.net.Uri
import android.webkit.WebResourceResponse
import com.zahidiubat.offlinepora.core.SitePaths
import java.io.ByteArrayInputStream
import java.io.File
import java.io.InputStream

/**
 * Serves everything the lesson WebView asks for from local storage.
 *
 * The lesson pages are the site's original HTML/JS/CSS, untouched: the app intercepts every
 * request and maps it to either
 *   • a downloaded chapter file under filesDir/chapters/<key>/…           (porashona.bd, cdn.porashona.bd)
 *   • a shared site file under filesDir/shared/…, else assets/web/…       (lesson-kit.js, base.css, icons …)
 *   • a bundled library under assets/lib/…                                (gsap, chart.js, three, katex, mathjax)
 *   • the bundled @font-face sheet for fonts.googleapis.com               (assets/fonts/fonts.css)
 * Everything else gets an empty 404 — the WebView never reaches the internet.
 */
class ReaderServer(
    private val context: Context,
    private val store: ChapterStore,
) {
    private val cache = HashMap<String, ByteArray>()

    fun intercept(uri: Uri): WebResourceResponse? {
        val host = uri.host?.lowercase() ?: return null
        val scheme = uri.scheme?.lowercase() ?: "https"
        if (scheme != "https" && scheme != "http") return null
        val path = uri.path ?: "/"
        return when (host) {
            "porashona.bd", "www.porashona.bd", "cdn.porashona.bd" -> serveSite(path)
            "fonts.googleapis.com" -> serveAsset("fonts/fonts.css", "text/css")
            "fonts.gstatic.com" -> notFound()
            "cdn.jsdelivr.net" -> serveCdn(path)
            else -> notFound()
        }
    }

    /** Serve a request for the site's own origin. Only downloaded chapter files and bundled/shared files exist. */
    private fun serveSite(path: String): WebResourceResponse {
        val clean = SitePaths.normalize(path)
        if (clean.startsWith("/book/")) {
            val key = chapterKeyOf(clean) ?: return notFound()
            val rel = store.relPath(key, clean)
            if (rel != null) {
                val f = store.file(key, rel)
                // Lesson pages are extensionless: they MUST be served as text/html or WebView
                // treats the response as a download and never finishes loading the page.
                if (f.exists() && f.isFile) return fileResponse(SitePaths.mimeOfSitePath(clean), f)
                if (rel.startsWith("lesson/")) return lessonMissing()
            }
            return notFound()
        }
        // bundled webfonts referenced by fonts.css as https://porashona.bd/fonts/<file>.woff2
        if (clean.startsWith("/fonts/")) {
            return serveAsset("fonts/" + clean.removePrefix("/fonts/"), SitePaths.mimeOf(clean))
        }
        // shared site files: filesDir/shared first (freshly downloaded), then the APK bundle
        val shared = store.sharedFileIfExists(clean)
        if (shared != null) return fileResponse(SitePaths.mimeOf(clean), shared)
        return serveAsset("web/" + clean.removePrefix("/"), SitePaths.mimeOf(clean))
    }

    private fun chapterKeyOf(cleanPath: String): String? {
        val m = Regex("^/book/(class-\\d+/[a-z0-9-]+/section-\\d+/[a-z0-9-]+)/").find(cleanPath) ?: return null
        return m.groupValues[1]
    }

    private fun serveCdn(path: String): WebResourceResponse {
        val clean = SitePaths.normalize(path)
        val mapped: Pair<String, String>? = when {
            clean == "/npm/gsap@3.12.5/dist/gsap.min.js" -> "lib/gsap.min.js" to "text/javascript"
            clean == "/npm/chart.js@4.4.1/dist/chart.umd.min.js" -> "lib/chart.umd.js" to "text/javascript"
            clean == "/npm/three@0.160.0/build/three.module.js" -> "lib/three.module.js" to "text/javascript"
            clean.startsWith("/npm/three@0.160.0/examples/jsm/") ->
                "lib/three-addons/" + clean.removePrefix("/npm/three@0.160.0/examples/jsm/") to "text/javascript"
            clean == "/npm/katex@0.16.11/dist/katex.min.js" -> "lib/katex/katex.min.js" to "text/javascript"
            clean == "/npm/katex@0.16.11/dist/katex.min.css" -> "lib/katex/katex.min.css" to "text/css"
            clean.startsWith("/npm/katex@0.16.11/dist/fonts/") ->
                "lib/katex/fonts/" + clean.removePrefix("/npm/katex@0.16.11/dist/fonts/") to SitePaths.mimeOf(clean)
            clean.startsWith("/npm/mathjax@3.2.2/es5/") ->
                "lib/mathjax/" + clean.removePrefix("/npm/mathjax@3.2.2/es5/") to SitePaths.mimeOf(clean)
            else -> null
        }
        if (mapped != null) return serveAsset(mapped.first, mapped.second)
        return notFound()
    }

    private fun serveAsset(assetPath: String, mime: String): WebResourceResponse {
        val bytes = cache.getOrPut(assetPath) {
            try {
                context.assets.open(assetPath).use { it.readBytes() }
            } catch (e: Exception) {
                ByteArray(0)
            }
        }
        if (bytes.isEmpty()) return notFound()
        return response(mime, ByteArrayInputStream(bytes))
    }

    private fun fileResponse(mime: String, file: File): WebResourceResponse =
        response(mime, file.inputStream())

    private fun response(mime: String, stream: InputStream): WebResourceResponse =
        WebResourceResponse(mime, if (isTextual(mime)) "utf-8" else null, stream).withCors()

    private fun isTextual(mime: String): Boolean =
        mime.startsWith("text/") || mime.contains("json") || mime.contains("svg") || mime.contains("javascript") ||
            mime.contains("manifest") || mime.contains("xml")

    private fun WebResourceResponse.withCors(): WebResourceResponse {
        setResponseHeaders(
            mapOf(
                "Access-Control-Allow-Origin" to "*",
                "Cache-Control" to "no-cache",
            )
        )
        return this
    }

    private fun notFound(): WebResourceResponse =
        WebResourceResponse("text/plain", "utf-8", ByteArrayInputStream(ByteArray(0))).withCors()

    private fun lessonMissing(): WebResourceResponse {
        val html = """<!doctype html><html lang="bn"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>পাতা পাওয়া যায়নি</title>
<style>body{font-family:serif;background:#fbf4e6;color:#1f2a44;margin:0;display:grid;place-items:center;min-height:100vh;text-align:center;padding:2rem}
.box{max-width:22rem}h1{font-size:1.4rem}p{line-height:1.8;color:#5b6478}</style></head>
<body><div class="box"><h1>এই অংশটি এখনো নামানো হয়নি</h1>
<p>অধ্যায়টি আবার ডাউনলোড করলে বাকি অংশগুলোও পাওয়া যাবে।</p></div></body></html>"""
        return WebHttp(html)
    }

    private fun WebHttp(html: String): WebResourceResponse =
        WebResourceResponse("text/html", "utf-8", ByteArrayInputStream(html.toByteArray(Charsets.UTF_8))).withCors()
}
