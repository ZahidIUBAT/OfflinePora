package com.zahidiubat.offlinepora.core

/** Site catalog: classes → books → chapters, parsed from the bundled assets/site/catalog.tsv. */
data class ClassInfo(val n: Int, val label: String, val age: String, val books: List<BookInfo>)
data class BookInfo(
    val index: Int,
    val cls: Int,
    val slug: String,
    val title: String,
    val icon: String,
    val color: String,
    val cover: String, // webp file name without extension, e.g. class-6-math
    val track: String, // "", "vocational", "english-version"
    val chapters: List<ChapterInfo>,
) {
    val vocational: Boolean get() = track == "vocational"
}

data class ChapterInfo(
    val bookIndex: Int,
    val n: Int,
    val slug: String,
    val title: String,
    val ready: Boolean,
    val key: String,   // class-6/math/section-1/swabhabik-shongkhya-o-bhognangsho
    val blurb: String,
) {
    val chapterPath: String get() = "/book/$key"
}

data class SizeMeta(val plainMb: Double, val videoMb: Double, val flags: Set<String>)

class Catalog(
    val site: String,
    val updated: String,
    val classes: List<ClassInfo>,
) {
    val books: List<BookInfo> = classes.flatMap { it.books }
    val chapters: List<ChapterInfo> = books.flatMap { it.chapters }
    val chapterByKey: Map<String, ChapterInfo> = chapters.filter { it.key.isNotEmpty() }.associateBy { it.key }
    val bookByIndex: Map<Int, BookInfo> = books.associateBy { it.index }
    private var meta: Map<String, SizeMeta> = emptyMap()

    fun setMeta(m: Map<String, SizeMeta>) {
        meta = m
    }

    /** The size estimates in force (carried over when the catalog is merged with the site's). */
    fun metaMap(): Map<String, SizeMeta> = meta

    fun metaFor(key: String): SizeMeta = meta[key] ?: SizeMeta(0.4, 0.4, emptySet())

    /** Chapter keys for a set of book indexes (only ready chapters). */
    fun keysForBooks(bookIndexes: Collection<Int>): List<String> =
        bookIndexes.flatMap { bi -> bookByIndex[bi]?.chapters?.filter { it.ready && it.key.isNotEmpty() }?.map { it.key } ?: emptyList() }

    fun keysForClasses(classNs: Collection<Int>): List<String> =
        classNs.flatMap { n -> classes.firstOrNull { it.n == n }?.books?.map { it.index } ?: emptyList() }
            .let { keysForBooks(it) }

    companion object {
        private val KEY_RE = Regex("^book/(class-\\d+/[^/]+/section-\\d+/[^/]+)/lesson/")

        fun parse(lines: Sequence<String>): Catalog {
            var site = "পড়াশোনা"
            var updated = ""
            val classRows = ArrayList<Triple<Int, String, String>>()
            val bookRows = ArrayList<Array<String>>()
            val chapterRows = ArrayList<Array<String>>()
            for (line in lines) {
                if (line.isEmpty()) continue
                val f = line.split('\t')
                when (f[0]) {
                    "M" -> {
                        site = f.getOrElse(1) { site }
                        updated = f.getOrElse(2) { "" }
                    }
                    "C" -> if (f.size >= 3) classRows.add(Triple(f[1].toIntOrNull() ?: 0, f[2], f.getOrElse(3) { "" }))
                    "B" -> if (f.size >= 8) bookRows.add(
                        arrayOf(f[1], f[2], f[3], f[4], f[5], f[6], f[7], f.getOrElse(8) { "" })
                    )
                    "H" -> if (f.size >= 7) chapterRows.add(arrayOf(f[1], f[2], f[3], f[4], f[5], f[6], f.getOrElse(7) { "" }))
                }
            }
            val chaptersByBook = HashMap<Int, MutableList<ChapterInfo>>()
            for (f in chapterRows) {
                val bi = f[0].toIntOrNull() ?: continue
                val ch = ChapterInfo(
                    bookIndex = bi,
                    n = f[1].toIntOrNull() ?: 0,
                    slug = f[2],
                    title = f[3],
                    ready = f[4] == "1",
                    key = f[5],
                    blurb = f[6],
                )
                chaptersByBook.getOrPut(bi) { ArrayList() }.add(ch)
            }
            val booksByClass = HashMap<Int, MutableList<BookInfo>>()
            for (f in bookRows) {
                val bi = f[0].toIntOrNull() ?: continue
                val clsN = f[1].toIntOrNull() ?: 0
                val book = BookInfo(
                    index = bi, cls = clsN, slug = f[2], title = f[3], icon = f[4],
                    color = f[5], cover = f[6], track = f[7],
                    chapters = chaptersByBook[bi] ?: emptyList(),
                )
                booksByClass.getOrPut(clsN) { ArrayList() }.add(book)
            }
            val classes = classRows.map { (n, label, age) ->
                ClassInfo(n, label, age, booksByClass[n] ?: emptyList())
            }
            return Catalog(site, updated, classes)
        }

        fun parseMeta(lines: Sequence<String>): Map<String, SizeMeta> {
            val out = HashMap<String, SizeMeta>()
            for (line in lines) {
                if (line.isEmpty()) continue
                val f = line.split('\t')
                if (f.size < 3) continue
                val plain = f[1].toDoubleOrNull() ?: 0.4
                val video = f[2].toDoubleOrNull() ?: plain
                val flags = f.getOrElse(3) { "" }.split(',').filter { it.isNotEmpty() }.toSet()
                out[f[0]] = SizeMeta(plain, video, flags)
            }
            return out
        }
    }
}
