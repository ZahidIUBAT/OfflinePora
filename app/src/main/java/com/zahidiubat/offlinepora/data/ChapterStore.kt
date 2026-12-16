package com.zahidiubat.offlinepora.data

import android.content.Context
import com.zahidiubat.offlinepora.core.SitePaths
import org.json.JSONObject
import java.io.File
import java.io.InputStream

/** The two save modes: animated lessons (scenes + narration + voice) or text only. */
enum class DownloadMode(val id: String) {
    PLAIN("plain"),
    VIDEO("video");

    companion object {
        fun fromId(id: String?): DownloadMode = if (id == "video") VIDEO else PLAIN
    }
}

data class ChapterFile(val size: Long, val etag: String, val sha: String)

data class ChapterManifest(
    val key: String,
    val mode: DownloadMode,
    val updatedAt: Long,
    val bytes: Long,
    /** keyed by chapter-relative path, e.g. "lesson/intro" or "assets/main.js" */
    val files: Map<String, ChapterFile>,
) {
    val lessonCount: Int get() = files.keys.count { it.startsWith("lesson/") }
}

/**
 * On-disk storage of downloaded chapters.
 *
 * Layout: filesDir/chapters/<safeKey>/<relative path under the chapter>, e.g.
 *   class-6__math__section-1__slug/lesson/intro
 *   class-6__math__section-1__slug/assets/main.js
 *   class-6__math__section-1__slug/manifest.json
 *
 * <safeKey> is the chapter key with '/' replaced by "__" — the same layout the probe
 * crawler used while developing. Shared site files (/shared/js/lesson-kit.js …) are
 * stored once in filesDir/shared/, mirroring their site paths, and the APK bundles
 * a copy under assets/web as a fallback.
 */
class ChapterStore(private val context: Context) {
    private val root: File get() = File(context.filesDir, "chapters").apply { mkdirs() }
    private val sharedRoot: File get() = File(context.filesDir, "shared")

    fun safeKey(key: String): String = key.replace("/", "__")

    fun dir(key: String): File = File(root, safeKey(key))

    fun manifestFile(key: String): File = File(dir(key), "manifest.json")

    fun file(key: String, relPath: String): File = File(dir(key), relPath)

    fun exists(key: String): Boolean = manifestFile(key).exists()

    fun readManifest(key: String): ChapterManifest? = readManifestFrom(manifestFile(key))

    private fun readManifestFrom(f: File): ChapterManifest? {
        if (!f.exists()) return null
        return try {
            parseManifest(f.readText())
        } catch (e: Exception) {
            null
        }
    }

    private fun parseManifest(text: String): ChapterManifest? {
        val j = JSONObject(text)
        val key = j.optString("key")
        if (key.isEmpty()) return null
        val filesObj = j.optJSONObject("files") ?: JSONObject()
        val files = LinkedHashMap<String, ChapterFile>()
        val it = filesObj.keys()
        while (it.hasNext()) {
            val p = it.next()
            val fo = filesObj.optJSONObject(p) ?: continue
            files[p] = ChapterFile(fo.optLong("size"), fo.optString("etag"), fo.optString("sha"))
        }
        return ChapterManifest(
            key = key,
            mode = DownloadMode.fromId(j.optString("mode")),
            updatedAt = j.optLong("updated"),
            bytes = j.optLong("bytes"),
            files = files,
        )
    }

    fun writeManifest(manifest: ChapterManifest) {
        val j = JSONObject()
        j.put("key", manifest.key)
        j.put("mode", manifest.mode.id)
        j.put("updated", manifest.updatedAt)
        j.put("bytes", manifest.bytes)
        val filesObj = JSONObject()
        for ((p, cf) in manifest.files) {
            filesObj.put(p, JSONObject().put("size", cf.size).put("etag", cf.etag).put("sha", cf.sha))
        }
        j.put("files", filesObj)
        val f = manifestFile(manifest.key)
        f.parentFile?.mkdirs()
        val tmp = File(f.parentFile, "manifest.json.tmp")
        tmp.writeText(j.toString())
        if (!tmp.renameTo(f)) {
            f.writeText(j.toString())
            tmp.delete()
        }
    }

    fun loadAll(): Map<String, ChapterManifest> {
        val out = HashMap<String, ChapterManifest>()
        val dirs = root.listFiles() ?: return out
        for (d in dirs) {
            if (!d.isDirectory) continue
            val m = readManifestFrom(File(d, "manifest.json"))
            if (m != null) out[m.key] = m
        }
        return out
    }

    fun writeFile(key: String, relPath: String, bytes: ByteArray): File {
        val f = File(dir(key), relPath)
        f.parentFile?.mkdirs()
        val tmp = File(f.parentFile, f.name + ".part")
        tmp.writeBytes(bytes)
        if (!tmp.renameTo(f)) {
            f.writeBytes(bytes)
            tmp.delete()
        }
        return f
    }

    fun readFile(key: String, relPath: String): InputStream? {
        val f = File(dir(key), relPath)
        return if (f.exists() && f.isFile) f.inputStream() else null
    }

    fun delete(key: String) {
        dir(key).deleteRecursively()
    }

    fun deleteAll() {
        root.deleteRecursively()
        root.mkdirs()
        sharedRoot.deleteRecursively()
    }

    /** Convert a site path (/book/<key>/lesson/intro) to a chapter-relative path (lesson/intro). */
    fun relPath(chapterKey: String, sitePath: String): String? {
        val prefix = "/book/$chapterKey/"
        if (!sitePath.startsWith(prefix)) return null
        val rel = sitePath.substring(prefix.length)
        if (rel.isEmpty() || rel.contains("..") || rel.startsWith("/")) return null
        return rel
    }

    fun sitePath(chapterKey: String, relPath: String): String = "/book/$chapterKey/$relPath"

    // ---- shared site files (/shared/…) stored once, globally ----

    fun sharedFile(sitePath: String): File {
        val safe = sitePath.trimStart('/').replace("..", "_")
        return File(sharedRoot, safe)
    }

    fun writeShared(sitePath: String, bytes: ByteArray) {
        val f = sharedFile(sitePath)
        f.parentFile?.mkdirs()
        val tmp = File(f.parentFile, f.name + ".part")
        tmp.writeBytes(bytes)
        if (!tmp.renameTo(f)) {
            f.writeBytes(bytes)
            tmp.delete()
        }
    }

    fun sharedFileIfExists(sitePath: String): File? {
        val f = sharedFile(sitePath)
        return if (f.exists() && f.isFile && f.length() > 0) f else null
    }

    fun normalizeKey(key: String): String = key.trim().trim('/')
}

/** Site-level constants used by the fetcher and the reader. */
object Site {
    const val SITE_HOST = "https://porashona.bd"
    const val CDN_HOST = "https://cdn.porashona.bd"
    const val LOCAL_ORIGIN = "https://porashona.bd"
    const val USER_AGENT = "Mozilla/5.0 (Linux; Android 16) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Mobile Safari/537.36 OfflinePora"

    fun preferCdn(path: String, vocational: Boolean): Boolean = vocational || SitePaths.isMedia(path)

    /**
     * Files the "text only" (PLAIN) mode leaves out of the download: the animated scene
     * module, narration audio and video clips. Everything else the lesson page needs —
     * text, diagrams, quiz, interactions, English voice clips — stays.
     */
    fun isVideoOnly(path: String): Boolean {
        val low = path.lowercase()
        if (low.endsWith("/assets/scene.js")) return true
        if (low.contains("/assets/audio/")) return true
        if (low.endsWith(".mp4") || low.endsWith(".webm")) return true
        return false
    }
}
