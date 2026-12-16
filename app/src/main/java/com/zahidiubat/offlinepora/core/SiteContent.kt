package com.zahidiubat.offlinepora.core

/** Catalog data as published on porashona.bd (/shared/data/catalog.json + parts.json). */
data class SiteChapter(
    val n: Int,
    val title: String,
    val slug: String,
    val ready: Boolean,
    val key: String,
    val blurb: String,
)

data class SiteBook(
    val slug: String,
    val title: String,
    val icon: String,
    val color: String,
    val cover: String,
    val track: String,
    val chapters: List<SiteChapter>,
)

data class SiteClass(val n: Int, val label: String, val age: String, val books: List<SiteBook>)

data class SiteCatalog(val site: String, val updated: String, val classes: List<SiteClass>) {
    val allChapters: List<SiteChapter> get() = classes.flatMap { c -> c.books.flatMap { it.chapters } }
    val books: List<SiteBook> get() = classes.flatMap { it.books }
}

/** One chapter that changed on the website. */
data class ChapterChange(
    val key: String,
    val title: String,
    val bookTitle: String,
    val classLabel: String,
)

/** What changed on porashona.bd compared with the catalog bundled inside the APK. */
data class ContentDiff(
    val siteUpdated: String,
    val bundledUpdated: String,
    /** Ready chapters the bundled catalog did not know about. */
    val newChapters: List<ChapterChange>,
    /** Chapters whose part list changed on the site. */
    val partChanges: List<ChapterChange>,
    /** Chapters that were non-ready in the bundle and are ready on the site. */
    val newlyReady: List<ChapterChange>,
    /** New book slugs that the bundle did not have. */
    val newBooks: List<String>,
) {
    val hasChanges: Boolean
        get() = newChapters.isNotEmpty() || partChanges.isNotEmpty() || newlyReady.isNotEmpty() || newBooks.isNotEmpty()

    /** True when the site's "updated" stamp differs from the bundled one. */
    val dateChanged: Boolean get() = siteUpdated.isNotEmpty() && siteUpdated != bundledUpdated

    /** Every chapter key that is worth (re)downloading after this check. */
    val changedKeys: List<String> get() = (newChapters + partChanges + newlyReady).map { it.key }.distinct()
}

/**
 * Compares the website's catalog with the bundled one, and merges site additions into the
 * app's [Catalog] so new chapters/books show up in the shelf and can be downloaded without
 * waiting for an app release. Pure logic — unit-tested on the JVM.
 */
object SiteContent {
    /** "/book/class-9/biology/section-3/kosh-bibhajon/lesson/intro" → "class-9/biology/section-3/kosh-bibhajon" */
    fun chapterKeyOf(path: String?): String {
        val p = path?.trim().orEmpty()
        if (p.isEmpty()) return ""
        val noLead = p.removePrefix("/").removePrefix("book/")
        val idx = noLead.indexOf("/lesson/")
        return if (idx > 0) noLead.substring(0, idx) else ""
    }

    /** Cover image name without directory/extension: "shared/covers/class-1-math.jpg" → "class-1-math". */
    fun coverName(cover: String): String {
        val base = cover.substringBefore('?').substringAfterLast('/')
        val dot = base.lastIndexOf('.')
        return if (dot > 0) base.substring(0, dot) else base
    }

    fun compare(
        bundled: Catalog,
        site: SiteCatalog,
        bundledParts: Map<String, List<String>>,
        siteParts: Map<String, List<String>>,
    ): ContentDiff {
        val newChapters = ArrayList<ChapterChange>()
        val partChanges = ArrayList<ChapterChange>()
        val newlyReady = ArrayList<ChapterChange>()
        val newBooks = ArrayList<String>()

        val bundledByKey = bundled.chapterByKey
        val bundledClassesByN = bundled.classes.associateBy { it.n }
        val bundledBooksByKey = HashMap<String, BookInfo>() // "class/book-slug" → book
        for (b in bundled.books) bundledBooksByKey["${b.cls}/${b.slug}"] = b
        val bundledNotReady = HashMap<String, ChapterInfo>() // "bookIndex/slug" → chapter with empty key
        for (ch in bundled.chapters) if (ch.key.isEmpty()) bundledNotReady["${ch.bookIndex}/${ch.slug}"] = ch

        for (cl in site.classes) {
            val bundledClass = bundledClassesByN[cl.n]
            for (book in cl.books) {
                val bundledBook = bundledBooksByKey["${cl.n}/${book.slug}"]
                val isNewBook = bundledBook == null
                if (isNewBook && book.slug.isNotEmpty() && book.chapters.isNotEmpty()) newBooks.add(book.slug)
                for (ch in book.chapters) {
                    if (!ch.ready || ch.key.isEmpty()) continue
                    val known = bundledByKey[ch.key]
                    if (known != null) {
                        val bp = bundledParts[ch.key]
                        val sp = siteParts[ch.key]
                        if (sp != null && sp.isNotEmpty() && sp != bp) {
                            partChanges.add(ChapterChange(ch.key, ch.title, book.title, cl.label))
                        }
                        continue
                    }
                    // Was it a non-ready bundled chapter that just became ready?
                    val nr = bundledBook?.let { bundledNotReady["${it.index}/${ch.slug}"] }
                    if (nr != null && !nr.ready) {
                        newlyReady.add(ChapterChange(ch.key, ch.title, book.title, cl.label))
                    } else {
                        newChapters.add(ChapterChange(ch.key, ch.title, book.title, cl.label))
                    }
                }
            }
        }

        return ContentDiff(
            siteUpdated = site.updated,
            bundledUpdated = bundled.updated,
            newChapters = newChapters,
            partChanges = partChanges,
            newlyReady = newlyReady,
            newBooks = newBooks.distinct(),
        )
    }

    /**
     * The bundled catalog with everything the website has added merged in: new chapters on
     * existing books, chapters that became ready, new books, new classes. Existing books and
     * chapters keep their stable indexes and metadata; site data wins for changed titles/blurbs.
     */
    fun merge(bundled: Catalog, site: SiteCatalog): Catalog {
        var nextBookIndex = (bundled.books.maxOfOrNull { it.index } ?: -1) + 1
        val bundledClassesByN = bundled.classes.associateBy { it.n }
        val siteClassesByN = site.classes.associateBy { it.n }

        // Every class known to either side, bundled first in bundled order.
        val classOrder = ArrayList<Int>()
        for (c in bundled.classes) classOrder.add(c.n)
        for (c in site.classes) if (c.n !in classOrder) classOrder.add(c.n)

        val mergedClasses = ArrayList<ClassInfo>(classOrder.size)
        for (n in classOrder) {
            val bc = bundledClassesByN[n]
            val sc = siteClassesByN[n]
            val bundledBooks = bc?.books.orEmpty()
            val bundledBySlug = bundledBooks.associateBy { it.slug }
            val outBooks = ArrayList<BookInfo>(bundledBooks.size + 2)

            // Keep bundled books in their order, merging site chapters into them.
            for (b in bundledBooks) {
                val sb = sc?.books?.firstOrNull { it.slug == b.slug }
                if (sb == null) {
                    outBooks.add(b)
                } else {
                    val merged = mergeChapters(b, sb.chapters)
                    outBooks.add(if (merged != b.chapters) b.copy(chapters = merged) else b)
                }
            }
            // Append site books the bundle did not have.
            if (sc != null) {
                for (sb in sc.books) {
                    if (bundledBySlug.containsKey(sb.slug)) continue
                    val idx = nextBookIndex++
                    // Covers are only bundled as .webp; a book unknown to the APK falls back to its icon tile.
                    val nb = BookInfo(
                        index = idx,
                        cls = n,
                        slug = sb.slug,
                        title = sb.title,
                        icon = sb.icon.ifBlank { "math" },
                        color = sb.color.ifBlank { "#7b5cff" },
                        cover = "",
                        track = sb.track,
                        chapters = emptyList(),
                    )
                    outBooks.add(nb.copy(chapters = mergeChapters(nb, sb.chapters)))
                }
            }
            mergedClasses.add(ClassInfo(n, bc?.label ?: sc?.label ?: "", bc?.age ?: sc?.age ?: "", outBooks))
        }
        val merged = Catalog(
            site = bundled.site,
            updated = site.updated.ifBlank { bundled.updated },
            classes = mergedClasses,
        )
        // Keep the bundled size estimates: known chapters keep their numbers, new ones fall
        // back to the Catalog default until the next app release ships a fresh meta.tsv.
        merged.setMeta(bundled.metaMap())
        return merged
    }

    private fun mergeChapters(book: BookInfo, siteChapters: List<SiteChapter>): List<ChapterInfo> {
        val out = ArrayList<ChapterInfo>(maxOf(book.chapters.size, siteChapters.size))
        val usedKeys = HashSet<String>()
        val siteByKey = siteChapters.filter { it.key.isNotEmpty() }.associateBy { it.key }
        // A chapter that was "not ready" in the bundle has no key yet: match it by slug so the
        // site's now-ready version replaces the placeholder instead of being added twice.
        val siteBySlug = siteChapters.associateBy { it.slug }

        for (b in book.chapters) {
            val sc = (if (b.key.isNotEmpty()) siteByKey[b.key] else null) ?: siteBySlug[b.slug]
            if (sc == null) {
                out.add(b)
                if (b.key.isNotEmpty()) usedKeys.add(b.key)
                continue
            }
            val key = if (b.key.isNotEmpty()) b.key else sc.key
            out.add(
                b.copy(
                    n = if (sc.n > 0) sc.n else b.n,
                    title = sc.title.ifBlank { b.title },
                    slug = sc.slug.ifBlank { b.slug },
                    ready = b.ready || sc.ready,
                    key = key,
                    blurb = sc.blurb.ifBlank { b.blurb },
                )
            )
            if (key.isNotEmpty()) usedKeys.add(key)
        }
        for (sc in siteChapters) {
            if (!sc.ready || sc.key.isEmpty() || usedKeys.contains(sc.key)) continue
            out.add(ChapterInfo(book.index, sc.n, sc.slug, sc.title, true, sc.key, sc.blurb))
            usedKeys.add(sc.key)
        }
        return out.sortedBy { it.n }
    }
}
