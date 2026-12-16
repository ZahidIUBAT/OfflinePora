package com.zahidiubat.offlinepora.data

import com.zahidiubat.offlinepora.core.Catalog
import com.zahidiubat.offlinepora.core.RefExtractor
import com.zahidiubat.offlinepora.core.SitePaths
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.withContext
import java.security.MessageDigest

/** Progress of one chapter download. */
data class DownloadProgress(
    val key: String,
    val done: Int,
    val total: Int,
    val bytes: Long,
    val currentPath: String = "",
) {
    val fraction: Float get() = if (total <= 0) 0f else (done.toFloat() / total).coerceIn(0f, 1f)
}

sealed interface ChapterResult {
    data class Ok(val key: String, val manifest: ChapterManifest) : ChapterResult
    data class Failed(val key: String, val message: String) : ChapterResult
}

/**
 * Kotlin port of tools/probe.py's crawler. Discovers every file one chapter needs by walking
 * the reference graph (lesson HTML → chapter assets → chapter modules → voice clips), fetches
 * it from porashona.bd (or cdn.porashona.bd for vocational books and audio) and writes it
 * under filesDir/chapters/<safeKey>/<relative path>.
 *
 * Shared site files (/shared/js/lesson-kit.js, /shared/css/base.css, icons …) are not copied
 * per chapter: the APK bundles them under assets/web and the reader serves them from there.
 *
 * "With video" downloads the optional scene module and the narration clips in assets/audio/;
 * "without video" skips scene.js, *.mp4, *.webm and assets/audio/.
 */
class ChapterDownloader(
    private val store: ChapterStore,
    private val catalog: Catalog,
    private val partsProvider: (String) -> List<String>,
) {
    private fun sha256(bytes: ByteArray): String {
        val md = MessageDigest.getInstance("SHA-256")
        return md.digest(bytes).joinToString("") { "%02x".format(it) }
    }

    suspend fun download(
        key: String,
        mode: DownloadMode,
        onProgress: (DownloadProgress) -> Unit = {},
    ): ChapterResult = withContext(Dispatchers.IO) {
        val chapter = catalog.chapterByKey[key]
            ?: return@withContext ChapterResult.Failed(key, "অধ্যায়টি ক্যাটালগে নেই")
        if (!chapter.ready) return@withContext ChapterResult.Failed(key, "অধ্যায়টি এখনো প্রস্তুত নয়")

        val book = catalog.bookByIndex[chapter.bookIndex]
        val vocational = book?.vocational == true
        val chapterDir = chapter.chapterPath // /book/<key>
        val parts = partsProvider(key)
        if (parts.isEmpty()) return@withContext ChapterResult.Failed(key, "অধ্যায়ের অংশের তালিকা নেই")

        val chapterFiles = LinkedHashMap<String, ChapterFile>()
        val queued = HashSet<String>()
        val queue = ArrayDeque<String>()
        var bytes = 0L
        var done = 0
        var totalExpected = 0
        var lastError = ""

        fun enqueue(path: String) {
            if (path.endsWith("/")) return
            // Only chapter-local files are stored per chapter.
            if (!path.startsWith("$chapterDir/")) return
            if (SitePaths.isChrome(path)) return
            if (mode == DownloadMode.PLAIN && Site.isVideoOnly(path)) return
            if (!queued.add(path)) return
            queue.add(path)
            totalExpected++
        }

        parts.forEach { enqueue("$chapterDir/lesson/$it") }
        enqueue("$chapterDir/assets/main.js")
        enqueue("$chapterDir/assets/style.css")

        // Re-downloading in a different mode: start from a clean folder so files skipped
        // in the new mode (scene.js, assets/audio, voice clips) don't linger from the old one.
        store.delete(key)
        store.dir(key).mkdirs()

        while (queue.isNotEmpty()) {
            val batch = ArrayList<String>(BATCH)
            while (queue.isNotEmpty() && batch.size < BATCH) batch.add(queue.removeFirst())
            val results = coroutineScope {
                batch.map { path ->
                    async(Dispatchers.IO) {
                        val preferCdn = Site.preferCdn(path, vocational)
                        path to Net.fetchSitePath(path, preferCdn)
                    }
                }.awaitAll()
            }
            for ((path, res) in results) {
                done++
                if (res.status == 200) {
                    val rel = path.substring(chapterDir.length + 1)
                    store.writeFile(key, rel, res.bytes)
                    chapterFiles[rel] = ChapterFile(
                        res.bytes.size.toLong(),
                        res.etag.ifEmpty { path.hashCode().toString() },
                        sha256(res.bytes),
                    )
                    bytes += res.bytes.size
                    val kind = RefExtractor.kindOf(rel)
                    if (kind != null && res.bytes.size < 2_000_000) {
                        val text = String(res.bytes, Charsets.UTF_8)
                        for (ref in RefExtractor.sitePaths(kind, path, text)) enqueue(ref)
                    }
                } else if (res.status == 0) {
                    lastError = "ইন্টারনেট সংযোগ নেই"
                }
                onProgress(DownloadProgress(key, done, maxOf(totalExpected, done + queue.size), bytes, path))
            }
        }

        val lessonsOk = chapterFiles.keys.count { it.startsWith("lesson/") }
        if (lessonsOk == 0) {
            store.delete(key)
            return@withContext ChapterResult.Failed(
                key,
                if (lastError.isNotEmpty()) lastError else "পাঠের পাতা নামানো যায়নি — ইন্টারনেট সংযোগ দেখুন",
            )
        }

        val manifest = ChapterManifest(
            key = key,
            mode = mode,
            updatedAt = System.currentTimeMillis(),
            bytes = bytes,
            files = chapterFiles,
        )
        store.writeManifest(manifest)
        onProgress(DownloadProgress(key, done, done, bytes, ""))
        ChapterResult.Ok(key, manifest)
    }

    companion object {
        private const val BATCH = 8
    }
}
