package com.zahidiubat.offlinepora.data

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.core.content.FileProvider
import com.zahidiubat.offlinepora.BuildConfig
import com.zahidiubat.offlinepora.core.ReleaseParsing
import com.zahidiubat.offlinepora.core.tr
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File
import java.net.HttpURLConnection
import java.net.URL

data class ReleaseInfo(
    val version: String,       // "0.2.0" (no leading v)
    val tag: String,           // "v0.2.0"
    val notes: String,
    val apkUrl: String,
    val size: Long,
    val publishedAt: String,
)

/** Why the last update check failed — drives the message the user sees. */
enum class UpdateError { NETWORK, NO_RELEASE, BAD_RESPONSE }

sealed interface UpdateState {
    data object Idle : UpdateState
    data object Checking : UpdateState
    data class Available(val release: ReleaseInfo) : UpdateState
    data object UpToDate : UpdateState
    data class Failed(val message: String, val error: UpdateError = UpdateError.NETWORK) : UpdateState
    data class Downloading(val release: ReleaseInfo, val done: Long, val total: Long) : UpdateState {
        val fraction: Float get() = if (total <= 0) 0f else (done.toFloat() / total).coerceIn(0f, 1f)
    }
    data class ReadyToInstall(val release: ReleaseInfo, val apk: File) : UpdateState
    data class InstallBlocked(val release: ReleaseInfo, val apk: File) : UpdateState
}

/**
 * In-app updater: finds the newest release of this repository and downloads its APK into
 * cacheDir/updates, then hands it to Android's package installer through a FileProvider.
 *
 * Three sources, tried in order — so one rate-limited or unreachable endpoint never leaves
 * the user without an answer:
 *   1. GitHub REST API   https://api.github.com/repos/<repo>/releases/latest (one small JSON)
 *   2. Plain github.com  .../releases/latest → redirect to /releases/tag/<tag>, then the
 *                        .../releases/expanded_assets/<tag> page for the APK link
 *   3. Releases Atom feed .../releases.atom (tag + notes; the APK URL is derived from the tag)
 */
class Updater(private val context: Context) {
    private val apiUrl: String = "https://api.github.com/repos/$REPO/releases/latest"
    private val webLatest: String = "https://github.com/$REPO/releases/latest"
    private val atomUrl: String = "https://github.com/$REPO/releases.atom"

    /** Result of one check: the release (if any) plus whether the network answered at all. */
    private sealed interface Lookup {
        data class Found(val release: ReleaseInfo) : Lookup
        data object NoRelease : Lookup
        data object Offline : Lookup
    }

    suspend fun latestRelease(): ReleaseInfo? = when (val l = lookup()) {
        is Lookup.Found -> l.release
        else -> null
    }

    private suspend fun lookup(): Lookup = withContext(Dispatchers.IO) {
        var reachable = false
        // 1. GitHub REST API
        try {
            val res = Net.get(apiUrl + "?ts=${System.currentTimeMillis()}", timeoutMs = 15000)
            if (res.status == 404) return@withContext Lookup.NoRelease
            if (res.status == 200) {
                reachable = true
                parseApiRelease(String(res.bytes, Charsets.UTF_8))?.let { return@withContext Lookup.Found(it) }
            }
            if (res.status > 0 && res.status != 403 && res.status != 429 && res.status < 500) reachable = true
        } catch (_: Exception) {
        }
        // 2. github.com/releases/latest → redirect gives the tag; expanded_assets gives the APK
        try {
            val info = webRelease() ?: return@withContext if (reachable) Lookup.NoRelease else Lookup.Offline
            return@withContext Lookup.Found(info)
        } catch (_: Exception) {
        }
        // 3. Atom feed
        try {
            val res = Net.get(atomUrl, timeoutMs = 15000)
            if (res.status == 200) {
                val xml = String(res.bytes, Charsets.UTF_8)
                val entry = ReleaseParsing.parseAtomFirstEntry(xml)
                if (entry != null) {
                    val ver = ReleaseParsing.versionOfTag(entry.tag)
                    return@withContext Lookup.Found(
                        ReleaseInfo(
                            version = ver,
                            tag = entry.tag,
                            notes = entry.notes,
                            apkUrl = apkDownloadUrl(entry.tag, "OfflinePora-$ver-release.apk"),
                            size = 0L,
                            publishedAt = entry.updated,
                        )
                    )
                }
                reachable = true
            }
        } catch (_: Exception) {
        }
        if (reachable) Lookup.NoRelease else Lookup.Offline
    }

    private fun parseApiRelease(body: String): ReleaseInfo? {
        return try {
            val j = JSONObject(body)
            val tag = j.optString("tag_name").trim()
            if (!ReleaseParsing.isValidTag(tag)) return null
            val version = ReleaseParsing.versionOfTag(tag)
            val assets = j.optJSONArray("assets")
            var apkUrl = ""
            var size = 0L
            if (assets != null) {
                // Prefer our versioned "OfflinePora-…-release.apk" asset if several APKs are attached.
                var fallbackUrl = ""
                var fallbackSize = 0L
                for (i in 0 until assets.length()) {
                    val a = assets.getJSONObject(i)
                    val name = a.optString("name").lowercase()
                    if (!name.endsWith(".apk")) continue
                    if (name.startsWith("offlinepora-")) {
                        apkUrl = a.optString("browser_download_url")
                        size = a.optLong("size")
                        break
                    }
                    if (fallbackUrl.isEmpty()) {
                        fallbackUrl = a.optString("browser_download_url")
                        fallbackSize = a.optLong("size")
                    }
                }
                if (apkUrl.isEmpty() && fallbackUrl.isNotEmpty()) {
                    apkUrl = fallbackUrl
                    size = fallbackSize
                }
            }
            if (apkUrl.isEmpty()) return null
            ReleaseInfo(
                version = version,
                tag = tag,
                notes = j.optString("body"),
                apkUrl = apkUrl,
                size = size,
                publishedAt = j.optString("published_at"),
            )
        } catch (e: Exception) {
            null
        }
    }

    /** Plain github.com pages: /releases/latest (redirect) + /releases/expanded_assets/<tag>. */
    private fun webRelease(): ReleaseInfo? {
        val (status, finalUrl) = getFinalUrl(webLatest)
        if (status != 200) return null
        val tag = ReleaseParsing.tagFromReleaseUrl(finalUrl)
        // /releases/latest redirects to /releases/tag/<tag>; if it didn't (e.g. cached page),
        // sniff the redirect target with one more request.
        val resolvedTag = tag ?: tagFromRedirect(webLatest) ?: return null
        val version = ReleaseParsing.versionOfTag(resolvedTag)
        val assetsHtml = try {
            Net.get("https://github.com/$REPO/releases/expanded_assets/${Uri.encode(resolvedTag)}", timeoutMs = 15000)
                .let { if (it.status == 200) String(it.bytes, Charsets.UTF_8) else "" }
        } catch (_: Exception) {
            ""
        }
        var apkUrl = ""
        var size = 0L
        if (assetsHtml.isNotEmpty()) {
            val assets = ReleaseParsing.parseExpandedAssets(assetsHtml)
            val apk = ReleaseParsing.pickApkAsset(assets)
            if (apk != null) {
                apkUrl = apk.href
                size = ReleaseParsing.assetSizeFromHtml(assetsHtml, apk.name)
            }
        }
        if (apkUrl.isEmpty()) apkUrl = apkDownloadUrl(resolvedTag, "OfflinePora-$version-release.apk")
        // Notes: best-effort from the Atom feed (same host); a failure here is not fatal.
        val notes = try {
            val res = Net.get(atomUrl, timeoutMs = 10000)
            if (res.status == 200) {
                val e = ReleaseParsing.parseAtomFirstEntry(String(res.bytes, Charsets.UTF_8))
                if (e != null && ReleaseParsing.versionOfTag(e.tag) == version) e.notes else ""
            } else ""
        } catch (_: Exception) {
            ""
        }
        return ReleaseInfo(version, resolvedTag, notes, apkUrl, size, "")
    }

    /** GET without following redirects; returns (status, Location-or-final-url). */
    private fun getFinalUrl(url: String): Pair<Int, String> {
        var conn: HttpURLConnection? = null
        return try {
            conn = (URL(url).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 15000
                readTimeout = 15000
                instanceFollowRedirects = false
                setRequestProperty("User-Agent", Site.USER_AGENT)
                setRequestProperty("Accept", "text/html,*/*")
            }
            val code = conn.responseCode
            val loc = conn.getHeaderField("Location") ?: ""
            try { conn.inputStream.close() } catch (_: Exception) {}
            if (code in 300..399 && loc.isNotEmpty()) code to loc else code to url
        } catch (e: Exception) {
            0 to ""
        } finally {
            try { conn?.disconnect() } catch (_: Exception) {}
        }
    }

    private fun tagFromRedirect(url: String): String? = try {
        val (_, loc) = getFinalUrl(url)
        ReleaseParsing.tagFromReleaseUrl(loc)
    } catch (_: Exception) {
        null
    }

    private fun apkDownloadUrl(tag: String, assetName: String): String =
        "https://github.com/$REPO/releases/download/$tag/$assetName"

    fun isNewer(version: String): Boolean = compareVersions(version, BuildConfig.VERSION_NAME) > 0

    suspend fun check(): UpdateState = when (val l = lookup()) {
        is Lookup.Found -> if (isNewer(l.release.version)) UpdateState.Available(l.release) else UpdateState.UpToDate
        Lookup.NoRelease -> UpdateState.Failed(
            tr("এখনো কোনো প্রকাশিত সংস্করণ পাওয়া যায়নি", "No published release was found yet"),
            UpdateError.NO_RELEASE,
        )
        Lookup.Offline -> UpdateState.Failed(
            tr(
                "আপডেটের খবর নেওয়া গেল না — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো",
                "Could not check for updates — check your internet connection and try again",
            ),
            UpdateError.NETWORK,
        )
    }

    suspend fun download(release: ReleaseInfo, onProgress: (Long, Long) -> Unit): File? = withContext(Dispatchers.IO) {
        val dir = File(context.cacheDir, "updates").apply { mkdirs() }
        val out = File(dir, "OfflinePora-${release.version}.apk")
        try {
            val conn = URL(release.apkUrl).openConnection() as HttpURLConnection
            conn.connectTimeout = 25000
            conn.readTimeout = 60000
            conn.instanceFollowRedirects = true
            conn.setRequestProperty("User-Agent", Site.USER_AGENT)
            if (conn.responseCode != 200) return@withContext null
            val total = if (release.size > 0) release.size else conn.contentLengthLong
            var done = 0L
            conn.inputStream.use { input ->
                out.outputStream().use { os ->
                    val buf = ByteArray(64 * 1024)
                    while (true) {
                        val n = input.read(buf)
                        if (n < 0) break
                        os.write(buf, 0, n)
                        done += n
                        onProgress(done, total)
                    }
                }
            }
            if (out.length() < 1024) return@withContext null
            out
        } catch (e: Exception) {
            null
        }
    }

    fun canInstallPackages(): Boolean = context.packageManager.canRequestPackageInstalls()

    fun openInstallPermissionSettings() {
        val intent = Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:${context.packageName}"))
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
    }

    /** Launch the system package installer for a downloaded APK. Returns false if it could not start. */
    fun install(apk: File): Boolean = try {
        val uri = FileProvider.getUriForFile(context, "${context.packageName}.fileprovider", apk)
        val intent = Intent(Intent.ACTION_VIEW)
            .setDataAndType(uri, "application/vnd.android.package-archive")
            .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(intent)
        true
    } catch (e: Exception) {
        false
    }

    companion object {
        const val REPO = "ZahidIUBAT/OfflinePora"

        /** Semantic-ish version compare: "0.10.0" > "0.9.1"; ignores "-debug" suffixes. */
        fun compareVersions(a: String, b: String): Int = com.zahidiubat.offlinepora.core.Version.compare(a, b)
    }
}
