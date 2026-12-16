package com.zahidiubat.offlinepora.core

/**
 * Search model and scoring, ported from the site's /shared/js/search.js so the app's
 * native search ranks results the same way the website does.
 */
data class SearchClass(val n: Int, val label: String)
data class SearchBook(val index: Int, val cls: SearchClass, val slug: String, val title: String)
data class SearchChapter(
    val index: Int,
    val book: SearchBook,
    val n: Int,
    val key: String,
    val title: String,
    val blurb: String,
    val label: String,
    val parts: List<Pair<String, String>>,
)

data class SearchRecord(
    val kind: Int,          // 0 chapter, 1 part, 2 heading
    val chapterIdx: Int,
    val partIdx: Int,
    val text: String,
    val anchor: String,
    val folded: String,
    val blurbFolded: String,   // only used for kind 0
    val context: String,
)

data class SearchHit(val score: Double, val record: SearchRecord, val chapter: SearchChapter)

data class SearchIndex(
    val classes: List<SearchClass>,
    val books: List<SearchBook>,
    val chapters: List<SearchChapter>,
    val records: List<SearchRecord>,
) {
    /** Same scoring as the website: own-text matches weigh most, chapter blurb/context less. */
    fun search(query: String, cls: Int? = null, limit: Int = 40): List<SearchHit> {
        val fq = Fold.fold(query)
        if (fq.isEmpty()) return emptyList()
        val words = Fold.words(query)
        if (words.isEmpty()) return emptyList()
        val out = ArrayList<SearchHit>()
        for (r in records) {
            val chapter = chapters[r.chapterIdx]
            if (cls != null && chapter.book.cls.n != cls) continue
            var score = 0.0
            var own = 0
            var ok = true
            for (w in words) {
                val i = r.folded.indexOf(w)
                if (i >= 0) {
                    own++
                    score += if (wordStart(r.folded, i)) 10.0 else 4.0
                    continue
                }
                if (r.blurbFolded.isNotEmpty()) {
                    val j = r.blurbFolded.indexOf(w)
                    if (j >= 0) {
                        own++
                        score += if (wordStart(r.blurbFolded, j)) 4.0 else 2.0
                        continue
                    }
                }
                if (r.context.indexOf(w) >= 0) {
                    score += 1.0
                    continue
                }
                ok = false
                break
            }
            if (!ok || own == 0) continue
            if (words.size > 1 && r.folded.contains(fq)) score += 12.0
            if (r.folded.startsWith(fq)) score += 8.0
            if (r.folded == fq || r.folded.startsWith("$fq ")) score += 6.0
            score += intArrayOf(14, 9, 0)[r.kind] - minOf(4.0, r.text.length / 30.0)
            out.add(SearchHit(score, r, chapter))
        }
        out.sortWith(
            compareByDescending<SearchHit> { it.score }
                .thenBy { it.chapter.book.cls.n }
                .thenBy { it.chapter.n }
                .thenBy { it.record.partIdx }
        )
        return if (out.size > limit) out.subList(0, limit) else out
    }

    private fun wordStart(hay: String, i: Int): Boolean = i == 0 || hay[i - 1] == ' '
}

/** Parser for the bundled site/search.tsv (and chapter parts built from it). */
object SearchParser {
    private val PREFIX_RE = Regex("^([^:]{1,40}):\\s*(.+)$")

    class Parsed(val index: SearchIndex, val partsByKey: Map<String, List<String>>, val partLabels: Map<String, List<String>>)

    fun parse(lines: Sequence<String>): Parsed {
        val classes = ArrayList<SearchClass>()
        val bookRows = ArrayList<Triple<Int, Int, String>>() // bookIdx -> (classIdx, slug, title)
        val bookTitles = HashMap<Int, String>()
        val chapterRows = ArrayList<Array<String>>() // ci, bi, n, key, title, blurb, label
        val partRows = HashMap<Int, MutableList<Pair<String, String>>>()
        val recRows = ArrayList<Array<String>>() // kind, ci, pi, text, anchor

        for (line in lines) {
            if (line.isEmpty()) continue
            val f = line.split('\t')
            when (f[0]) {
                "C" -> if (f.size >= 3) classes.add(SearchClass(f[1].toIntOrNull() ?: 0, f[2]))
                "B" -> if (f.size >= 5) bookRows.add(Triple(f[1].toIntOrNull() ?: 0, f[2].toIntOrNull() ?: 0, f[3] + "\t" + f[4]))
                "H" -> if (f.size >= 8) chapterRows.add(arrayOf(f[1], f[2], f[3], f[4], f[5], f[6], f[7]))
                "P" -> if (f.size >= 5) {
                    val ci = f[1].toIntOrNull() ?: -1
                    partRows.getOrPut(ci) { ArrayList() }.add(f[3] to f[4])
                }
                "R" -> if (f.size >= 5) recRows.add(arrayOf(f[1], f[2], f[3], f[4], if (f.size > 5) f[5] else ""))
            }
        }

        val books = ArrayList<SearchBook>()
        for ((bi, row) in bookRows.withIndex()) {
            val (idx, ci, rest) = row
            val slug = rest.substringBefore('\t')
            val title = rest.substringAfter('\t')
            val cls = classes.getOrElse(ci) { SearchClass(0, "") }
            books.add(SearchBook(idx, cls, slug, title))
            bookTitles[idx] = title
        }
        val booksByIndex = books.associateBy { it.index }

        val chapters = ArrayList<SearchChapter>()
        val partsByKey = HashMap<String, List<String>>()
        val partLabels = HashMap<String, List<String>>()
        val chapterIdxByRow = HashMap<Int, Int>()
        for ((rowIdx, row) in chapterRows.withIndex()) {
            val ci = row[0].toIntOrNull() ?: continue
            val bi = row[1].toIntOrNull() ?: continue
            val n = row[2].toIntOrNull() ?: continue
            val key = row[3]
            val title = row[4]
            val blurb = row[5]
            val label = row[6]
            val book = booksByIndex[bi] ?: SearchBook(bi, SearchClass(0, ""), "", "")
            val parts = (partRows[ci] ?: emptyList()).toList()
            chapters.add(SearchChapter(ci, book, n, key, title, blurb, label, parts))
            chapterIdxByRow[ci] = chapters.size - 1
            partsByKey[key] = parts.map { it.first }
            partLabels[key] = parts.map { it.second }
        }
        val chapterByRow = chapters.associateBy { it.index }

        val records = ArrayList<SearchRecord>(recRows.size)
        val ctxCache = HashMap<Int, String>()
        val chapterFoldCache = HashMap<Int, String>()
        val partFoldCache = HashMap<Int, String>()
        for (f in recRows) {
            val kind = f[0].toIntOrNull() ?: continue
            val ci = f[1].toIntOrNull() ?: continue
            val pi = f[2].toIntOrNull() ?: 0
            val text = f[3]
            val anchor = f[4]
            val chapter = chapterByRow[ci] ?: continue
            val ctx = ctxCache.getOrPut(ci) {
                val slugWords = chapter.key.substringAfterLast('/').replace('-', ' ')
                Fold.fold(
                    "${chapter.book.cls.label} ${chapter.book.cls.n} class ${chapter.book.title} " +
                        "${chapter.book.slug} ${chapter.title} $slugWords"
                )
            }
            when (kind) {
                0 -> {
                    val slugWords = chapter.key.substringAfterLast('/').replace('-', ' ')
                    records.add(
                        SearchRecord(
                            0, chapter.index, 0, chapter.title, "",
                            chapterFoldCache.getOrPut(ci) { Fold.fold("${chapter.title} $slugWords") },
                            Fold.fold(chapter.blurb),
                            ctx
                        )
                    )
                }
                2 -> records.add(SearchRecord(2, chapter.index, pi, text, anchor, Fold.fold(text), "", ctx))
                else -> {
                    val slug = chapter.parts.getOrNull(pi)?.first ?: ""
                    val m = PREFIX_RE.matchEntire(text)
                    val core = m?.groupValues?.get(2) ?: text
                    val folded = partFoldCache.getOrPut(ci * 1000 + pi) {
                        Fold.fold("$core ${slug.replace('-', ' ')}")
                    }
                    val extra = if (m != null) " " + Fold.fold(m.groupValues[1]) else ""
                    records.add(SearchRecord(1, chapter.index, pi, text, "", folded, "", ctx + extra))
                }
            }
        }
        return Parsed(SearchIndex(classes, books, chapters, records), partsByKey, partLabels)
    }
}
