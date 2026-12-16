package com.zahidiubat.offlinepora.data

import java.io.ByteArrayOutputStream
import java.net.HttpURLConnection
import java.net.URL

data class FetchResult(val status: Int, val bytes: ByteArray, val etag: String, val contentType: String)

/** Small HTTP helper on top of HttpURLConnection (no extra dependency). */
object Net {
    fun get(url: String, ifNoneMatch: String? = null, timeoutMs: Int = 25000): FetchResult {
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(url).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = timeoutMs
                readTimeout = timeoutMs
                instanceFollowRedirects = true
                setRequestProperty("User-Agent", Site.USER_AGENT)
                setRequestProperty("Accept", "*/*")
                if (!ifNoneMatch.isNullOrEmpty()) setRequestProperty("If-None-Match", ifNoneMatch)
            }
            val code = conn.responseCode
            val etag = conn.getHeaderField("ETag") ?: ""
            val ct = conn.getHeaderField("Content-Type") ?: ""
            if (code == 200) {
                val input = conn.inputStream
                val out = ByteArrayOutputStream()
                val buf = ByteArray(32 * 1024)
                while (true) {
                    val n = input.read(buf)
                    if (n < 0) break
                    out.write(buf, 0, n)
                    if (out.size() > 40 * 1024 * 1024) break // safety cap
                }
                input.close()
                FetchResult(200, out.toByteArray(), etag, ct)
            } else {
                try { conn.errorStream?.close() } catch (_: Exception) {}
                FetchResult(code, ByteArray(0), etag, ct)
            }
        } catch (e: Exception) {
            FetchResult(0, ByteArray(0), "", "")
        } finally {
            try { conn?.disconnect() } catch (_: Exception) {}
        }
    }

    /** Fetch a site path, preferring the given host and falling back to the other one. */
    fun fetchSitePath(path: String, preferCdn: Boolean): FetchResult {
        val primary = if (preferCdn) Site.CDN_HOST else Site.SITE_HOST
        val secondary = if (preferCdn) Site.SITE_HOST else Site.CDN_HOST
        val first = get(primary + path)
        if (first.status == 200) return first
        val second = get(secondary + path)
        return if (second.status == 200) second else first
    }

    fun urlFor(path: String, preferCdn: Boolean): String = (if (preferCdn) Site.CDN_HOST else Site.SITE_HOST) + path
}
