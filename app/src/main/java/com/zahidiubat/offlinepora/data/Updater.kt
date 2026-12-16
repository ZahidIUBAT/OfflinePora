package com.zahidiubat.offlinepora.data

import android.content.Context
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.core.content.FileProvider
import com.zahidiubat.offlinepora.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.File

data class ReleaseInfo(
    val version: String,       // "0.2.0" (no leading v)
    val tag: String,           // "v0.2.0"
    val notes: String,
    val apkUrl: String,
    val size: Long,
    val publishedAt: String,
)

sealed interface UpdateState {
    data object Idle : UpdateState
    data object Checking : UpdateState
    data class Available(val release: ReleaseInfo) : UpdateState
    data object UpToDate : UpdateState
    data class Failed(val message: String) : UpdateState
    data class Downloading(val release: ReleaseInfo, val done: Long, val total: Long) : UpdateState {
        val fraction: Float get() = if (total <= 0) 0f else (done.toFloat() / total).coerceIn(0f, 1f)
    }
    data class ReadyToInstall(val release: ReleaseInfo, val apk: File) : UpdateState
    data class InstallBlocked(val release: ReleaseInfo, val apk: File) : UpdateState
}

/**
 * In-app updater: asks the GitHub Releases API for this repository's latest release,
 * compares its tag with the installed versionName, downloads the APK asset into
 * cacheDir/updates and hands it to Android's package installer through a FileProvider.
 */
class Updater(private val context: Context) {
    private val apiUrl: String = "https://api.github.com/repos/$REPO/releases/latest"

    suspend fun latestRelease(): ReleaseInfo? = withContext(Dispatchers.IO) {
        val res = Net.get(apiUrl + "?ts=${System.currentTimeMillis()}")
        if (res.status != 200) return@withContext null
        try {
            val j = JSONObject(String(res.bytes, Charsets.UTF_8))
            val tag = j.optString("tag_name")
            val version = tag.removePrefix("v")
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
            if (tag.isEmpty() || apkUrl.isEmpty()) return@withContext null
            ReleaseInfo(version, tag, j.optString("body"), apkUrl, size, j.optString("published_at"))
        } catch (e: Exception) {
            null
        }
    }

    fun isNewer(version: String): Boolean = compareVersions(version, BuildConfig.VERSION_NAME) > 0

    suspend fun check(): UpdateState = when (val rel = latestRelease()) {
        null -> UpdateState.Failed("আপডেটের তথ্য পাওয়া যায়নি — ইন্টারনেট সংযোগ দেখুন")
        else -> if (isNewer(rel.version)) UpdateState.Available(rel) else UpdateState.UpToDate
    }

    suspend fun download(release: ReleaseInfo, onProgress: (Long, Long) -> Unit): File? = withContext(Dispatchers.IO) {
        val dir = File(context.cacheDir, "updates").apply { mkdirs() }
        val out = File(dir, "OfflinePora-${release.version}.apk")
        try {
            val conn = java.net.URL(release.apkUrl).openConnection() as java.net.HttpURLConnection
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
        fun compareVersions(a: String, b: String): Int {
            val pa = a.substringBefore('-').split('.').map { it.toIntOrNull() ?: 0 }
            val pb = b.substringBefore('-').split('.').map { it.toIntOrNull() ?: 0 }
            for (i in 0 until maxOf(pa.size, pb.size)) {
                val x = pa.getOrElse(i) { 0 }
                val y = pb.getOrElse(i) { 0 }
                if (x != y) return x.compareTo(y)
            }
            return 0
        }
    }
}
