package com.zahidiubat.offlinepora.data

import com.zahidiubat.offlinepora.core.RefExtractor
import com.zahidiubat.offlinepora.core.SitePaths
import java.io.File
import java.security.MessageDigest

data class CrawlResult(
    /** chapter-relative path → size/sha */
    val files: Map<String, CrawlFile>,
    val bytes: Long,
)

data class CrawlFile(val size: Long, val sha: String)

/**
 * Walks an installed chapter's files on disk starting at its lesson pages and finds
 * every chapter-local file the pages actually need. Files that are on disk but no longer
 * referenced (e.g. an old voice clip) drop out; files that are referenced but missing are
 * reported through [missing].
 *
 * Shared site files (/shared/…) are not part of a chapter: the reader serves them from
 * filesDir/shared or the APK bundle.
 */
class ChapterCrawl(private val store: ChapterStore) {
    private val md = MessageDigest.getInstance("SHA-256")

    private fun shaOf(file: File): String {
        md.reset()
        file.inputStream().use { input ->
            val buf = ByteArray(32 * 1024)
            while (true) {
                val n = input.read(buf)
                if (n < 0) break
                md.update(buf, 0, n)
            }
        }
        return md.digest().joinToString("") { "%02x".format(it) }
    }

    fun crawl(key: String): Pair<CrawlResult, Set<String>> {
        val dir = store.dir(key)
        val lessonDir = File(dir, "lesson")
        val chapterDir = "/book/$key"
        val visited = LinkedHashMap<String, CrawlFile>()
        val missing = LinkedHashSet<String>()
        val queue = ArrayDeque<String>()
        val queued = HashSet<String>()

        fun enqueue(rel: String) {
            if (rel.isEmpty() || rel.contains("..") || rel.startsWith("/")) return
            if (queued.add(rel)) queue.add(rel)
        }

        val starts = lessonDir.listFiles()?.filter { it.isFile && !it.name.endsWith(".part") }?.map { "lesson/${it.name}" }?.sorted().orEmpty()
        starts.forEach { enqueue(it) }
        if (starts.isEmpty()) enqueue("assets/main.js")
        enqueue("assets/style.css")

        while (queue.isNotEmpty()) {
            val rel = queue.removeFirst()
            val f = store.file(key, rel)
            if (!f.exists() || !f.isFile) {
                if (rel.startsWith("assets/")) missing.add(rel)
                continue
            }
            visited[rel] = CrawlFile(f.length(), shaOf(f))
            val kind = RefExtractor.kindOf(rel) ?: continue
            if (f.length() > 2_000_000) continue
            val text = try {
                f.readText()
            } catch (e: Exception) {
                continue
            }
            val sitePath = "$chapterDir/$rel"
            for (p in RefExtractor.sitePaths(kind, sitePath, text)) {
                if (SitePaths.isChrome(p)) continue
                if (p.startsWith("$chapterDir/")) {
                    val r = p.substring(chapterDir.length + 1)
                    if (!Site.isVideoOnly(r)) enqueue(r)
                }
            }
        }
        val bytes = visited.values.sumOf { it.size }
        return CrawlResult(visited, bytes) to missing
    }
}
