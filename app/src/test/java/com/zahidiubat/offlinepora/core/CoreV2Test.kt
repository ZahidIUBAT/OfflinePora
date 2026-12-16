package com.zahidiubat.offlinepora.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** v0.2 additions: language switch + digits, updater parsing, site-content diff/merge, lesson MIME. */
class LocTest {
    private fun withEnglish(en: Boolean, block: () -> Unit) {
        val old = UiLang.english
        UiLang.english = en
        try {
            block()
        } finally {
            UiLang.english = old
        }
    }

    @Test fun banglaDigitsRoundTrip() {
        assertEquals("০১২৩৪৫৬৭৮৯", toBanglaDigits("0123456789"))
        assertEquals("0123456789", toAsciiDigits("০১২৩৪৫৬৭৮৯"))
        assertEquals("ক্লাস ৬", toBanglaDigits("ক্লাস 6"))
        assertEquals("10.9 MB", toAsciiDigits(toBanglaDigits("10.9 MB")))
    }

    @Test fun digitsFollowUiLanguage() {
        withEnglish(false) {
            assertEquals("১২৩", digits("123"))
            assertEquals("৪২", digits(42))
            assertEquals("৭", digits(7L))
        }
        withEnglish(true) {
            assertEquals("123", digits("123"))
            assertEquals("42", digits("৪২"))
            assertEquals("42", digits(42))
            assertEquals("7", digits(7L))
        }
    }

    @Test fun trPicksLanguage() {
        withEnglish(false) { assertEquals("বাংলা", tr("বাংলা", "English")) }
        withEnglish(true) { assertEquals("English", tr("বাংলা", "English")) }
    }
}

class LessonMimeTest {
    private val lesson = "/book/class-9/biology-en/section-3/cell-division/lesson/intro"
    private val mainJs = "/book/class-9/biology-en/section-3/cell-division/assets/main.js"

    @Test fun lessonPagesHaveNoExtensionButAreHtml() {
        assertTrue(SitePaths.isLessonPage(lesson))
        assertEquals("", SitePaths.extension(lesson))
        assertEquals("text/html", SitePaths.mimeOfSitePath(lesson))
        // The old extension-only lookup returned application/octet-stream — the v0.1 reader bug.
        assertEquals("application/octet-stream", SitePaths.mimeOf(lesson))
    }

    @Test fun directoryUrlIsNotALessonPage() {
        assertFalse(SitePaths.isLessonPage("/book/class-9/biology/section-3/kosh-bibhajon/lesson/"))
        assertFalse(SitePaths.isLessonPage("/book/class-9/biology/section-3/kosh-bibhajon/lesson"))
    }

    @Test fun normalFilesKeepTheirMime() {
        assertEquals("text/javascript", SitePaths.mimeOfSitePath(mainJs))
        assertEquals("text/css", SitePaths.mimeOfSitePath("/book/x/assets/style.css"))
        assertEquals("image/webp", SitePaths.mimeOfSitePath("/shared/img/a.webp"))
        assertEquals("audio/mp4", SitePaths.mimeOfSitePath("/book/x/assets/audio/01.m4a"))
    }

    @Test fun refExtractorTreatsLessonsAsHtml() {
        assertEquals(RefExtractor.Kind.HTML, RefExtractor.kindOf(lesson))
        assertNull(RefExtractor.kindOf("/book/x/assets/voice/a.m4a"))
        assertNull(RefExtractor.kindOf("/book/x/assets/poster"))
    }
}

class ReleaseParsingTest {
    @Test fun tagFromReleaseUrl() {
        assertEquals("v0.2.0", ReleaseParsing.tagFromReleaseUrl("https://github.com/ZahidIUBAT/OfflinePora/releases/tag/v0.2.0"))
        assertEquals("v1.0.0", ReleaseParsing.tagFromReleaseUrl("/ZahidIUBAT/OfflinePora/releases/tag/v1.0.0?x=1"))
        assertNull(ReleaseParsing.tagFromReleaseUrl("https://github.com/ZahidIUBAT/OfflinePora/releases/latest"))
        assertNull(ReleaseParsing.tagFromReleaseUrl("https://github.com/ZahidIUBAT/OfflinePora/releases/tag/not-a-version"))
    }

    @Test fun tagValidation() {
        assertTrue(ReleaseParsing.isValidTag("v0.2.0"))
        assertTrue(ReleaseParsing.isValidTag("0.2.0"))
        assertTrue(ReleaseParsing.isValidTag("1.0"))
        assertFalse(ReleaseParsing.isValidTag("release-1"))
        assertFalse(ReleaseParsing.isValidTag(""))
        assertEquals("0.2.0", ReleaseParsing.versionOfTag("v0.2.0"))
        assertEquals("0.2.0", ReleaseParsing.versionOfTag("0.2.0"))
    }

    @Test fun xmlEntitiesDecode() {
        assertEquals("a < b & c > d", ReleaseParsing.xmlUnescape("a &lt; b &amp; c &gt; d"))
        assertEquals("“ক” — ১", ReleaseParsing.xmlUnescape("&#8220;ক&#8221; — &#2535;"))
        assertEquals("\"x\" 'y'", ReleaseParsing.xmlUnescape("&quot;x&quot; &apos;y&apos;"))
    }

    @Test fun htmlNotesBecomePlainText() {
        val html = "&lt;h2&gt;নতুন কী&lt;/h2&gt;&lt;ul&gt;&lt;li&gt;রিডার ঠিক হলো&lt;/li&gt;&lt;li&gt;&lt;b&gt;আপডেট&lt;/b&gt; কাজ করে&lt;/li&gt;&lt;/ul&gt;"
        val text = ReleaseParsing.htmlToText(html)
        assertTrue(text.contains("নতুন কী"))
        assertTrue(text.contains("• রিডার ঠিক হলো"))
        assertTrue(text.contains("• আপডেট কাজ করে"))
        assertFalse(text.contains("<"))
    }

    @Test fun atomFeedFirstEntry() {
        val xml = """
            <?xml version="1.0" encoding="UTF-8"?>
            <feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en-US">
              <title>Release notes from OfflinePora</title>
              <entry>
                <id>tag:github.com,2008:Repository/1/v0.2.0</id>
                <updated>2026-12-16T10:00:00Z</updated>
                <link rel="alternate" type="text/html" href="https://github.com/ZahidIUBAT/OfflinePora/releases/tag/v0.2.0"/>
                <title>OfflinePora v0.2.0</title>
                <content type="html">&lt;p&gt;রিডার ও আপডেট ঠিক&lt;/p&gt;</content>
              </entry>
              <entry>
                <updated>2026-12-01T10:00:00Z</updated>
                <link rel="alternate" type="text/html" href="https://github.com/ZahidIUBAT/OfflinePora/releases/tag/v0.1.0"/>
                <title>OfflinePora v0.1.0</title>
                <content type="html">&lt;p&gt;purana&lt;/p&gt;</content>
              </entry>
            </feed>
        """.trimIndent()
        val e = ReleaseParsing.parseAtomFirstEntry(xml)
        assertNotNull(e)
        e!!
        assertEquals("v0.2.0", e.tag)
        assertEquals("OfflinePora v0.2.0", e.title)
        assertEquals("রিডার ও আপডেট ঠিক", e.notes)
        assertEquals("2026-12-16T10:00:00Z", e.updated)
    }

    @Test fun expandedAssetsAndSize() {
        val html = """
            <div class="Box-row">
              <a href="/ZahidIUBAT/OfflinePora/releases/download/v0.1.0/OfflinePora-0.1.0-release.apk" rel="nofollow" data-view-component="true" class="Truncate">
                <span class="Truncate-text">OfflinePora-0.1.0-release.apk</span>
              </a>
              <span class="text-bold">10.9 MB</span>
            </div>
            <div class="Box-row">
              <a href="/ZahidIUBAT/OfflinePora/releases/download/v0.1.0/source.zip">source.zip</a>
              <span>1.2 MB</span>
            </div>
        """.trimIndent()
        val assets = ReleaseParsing.parseExpandedAssets(html)
        assertEquals(2, assets.size)
        assertEquals("OfflinePora-0.1.0-release.apk", assets[0].name)
        assertEquals(
            "https://github.com/ZahidIUBAT/OfflinePora/releases/download/v0.1.0/OfflinePora-0.1.0-release.apk",
            assets[0].href,
        )
        val apk = ReleaseParsing.pickApkAsset(assets)
        assertNotNull(apk)
        assertEquals("OfflinePora-0.1.0-release.apk", apk!!.name)
        val size = ReleaseParsing.assetSizeFromHtml(html, apk.name)
        assertEquals((10.9 * 1024 * 1024).toLong(), size)
    }

    @Test fun humanSizes() {
        assertEquals((10.9 * 1024 * 1024).toLong(), ReleaseParsing.parseHumanSize("10.9 MB"))
        assertEquals(512L * 1024, ReleaseParsing.parseHumanSize("512 KB"))
        assertEquals(2L * 1024 * 1024 * 1024, ReleaseParsing.parseHumanSize("2 GB"))
        assertEquals(0L, ReleaseParsing.parseHumanSize("no size here"))
    }
}

class SiteContentTest {
    private fun bundled(): Catalog = Catalog.parse(
        sequenceOf(
            "M\tপড়াশোনা\t2026-11-27",
            "C\t9\tনবম-দশম শ্রেণি\t১৪–১৫",
            "B\t10\t9\tbiology\tজীববিজ্ঞান\tmicroscope\t#2f8f5b\tclass-9-biology\t",
            "H\t10\t1\tkosh\tকোষ\t1\tclass-9/biology/section-1/kosh\tকোষের গল্প",
            "H\t10\t2\tbibhajon\tকোষ বিভাজন\t0\t\tএখনো তৈরি হচ্ছে",
        )
    )

    private fun site(): SiteCatalog = SiteCatalog(
        site = "পড়াশোনা",
        updated = "2026-12-15",
        classes = listOf(
            SiteClass(
                n = 9, label = "নবম-দশম শ্রেণি", age = "১৪–১৫",
                books = listOf(
                    SiteBook(
                        slug = "biology", title = "জীববিজ্ঞান", icon = "microscope", color = "#2f8f5b",
                        cover = "shared/covers/class-9-biology.jpg", track = "",
                        chapters = listOf(
                            SiteChapter(1, "কোষ", "kosh", true, "class-9/biology/section-1/kosh", "কোষের গল্প"),
                            // was ready=0 with no key in the bundle → now ready
                            SiteChapter(2, "কোষ বিভাজন", "bibhajon", true, "class-9/biology/section-2/bibhajon", "মাইটোসিস"),
                            // brand new chapter
                            SiteChapter(3, "নতুন অধ্যায়", "notun", true, "class-9/biology/section-3/notun", "নতুন"),
                        ),
                    ),
                    SiteBook(
                        slug = "chemistry", title = "রসায়ন", icon = "flask", color = "#c4402f",
                        cover = "shared/covers/class-9-chemistry.jpg", track = "",
                        chapters = listOf(
                            SiteChapter(1, "পদার্থের অবস্থা", "condition", true, "class-9/chemistry/section-1/condition", ""),
                        ),
                    ),
                ),
            )
        ),
    )

    @Test fun chapterKeyFromPath() {
        assertEquals(
            "class-9/biology/section-1/kosh",
            SiteContent.chapterKeyOf("/book/class-9/biology/section-1/kosh/lesson/intro"),
        )
        assertEquals(
            "class-9/biology/section-1/kosh",
            SiteContent.chapterKeyOf("book/class-9/biology/section-1/kosh/lesson/mcq"),
        )
        assertEquals("", SiteContent.chapterKeyOf("/shared/data/catalog.json"))
        assertEquals("", SiteContent.chapterKeyOf(null))
    }

    @Test fun coverNameStripsFolderAndExtension() {
        assertEquals("class-9-biology", SiteContent.coverName("shared/covers/class-9-biology.jpg"))
        assertEquals("class-9-biology", SiteContent.coverName("shared/covers/class-9-biology.webp?v=2"))
    }

    @Test fun compareFindsNewChangedAndNewlyReady() {
        val bundledParts = mapOf(
            "class-9/biology/section-1/kosh" to listOf("intro", "vibhajon"),
        )
        val siteParts = mapOf(
            "class-9/biology/section-1/kosh" to listOf("intro", "vibhajon", "mitosis"),
            "class-9/biology/section-2/bibhajon" to listOf("intro"),
            "class-9/biology/section-3/notun" to listOf("intro", "quiz"),
            "class-9/chemistry/section-1/condition" to listOf("intro"),
        )
        val diff = SiteContent.compare(bundled(), site(), bundledParts, siteParts)
        assertTrue(diff.hasChanges)
        assertTrue(diff.dateChanged)
        assertEquals(listOf("class-9/biology/section-2/bibhajon"), diff.newlyReady.map { it.key })
        // the new chapter, plus the chapter of the brand-new book
        assertEquals(
            listOf("class-9/biology/section-3/notun", "class-9/chemistry/section-1/condition"),
            diff.newChapters.map { it.key },
        )
        assertEquals(listOf("class-9/biology/section-1/kosh"), diff.partChanges.map { it.key })
        assertEquals(listOf("chemistry"), diff.newBooks)
        assertEquals(
            setOf(
                "class-9/biology/section-3/notun",
                "class-9/chemistry/section-1/condition",
                "class-9/biology/section-2/bibhajon",
                "class-9/biology/section-1/kosh",
            ),
            diff.changedKeys.toSet(),
        )
        assertEquals(4, diff.changedKeys.size)
        assertEquals("কোষ বিভাজন", diff.newlyReady[0].title)
        assertEquals("জীববিজ্ঞান", diff.newlyReady[0].bookTitle)
    }

    @Test fun identicalCatalogsShowNoChanges() {
        val site = SiteCatalog(
            site = "পড়াশোনা",
            updated = "2026-11-27",
            classes = listOf(
                SiteClass(
                    9, "নবম-দশম শ্রেণি", "১৪–১৫",
                    listOf(
                        SiteBook(
                            "biology", "জীববিজ্ঞান", "microscope", "#2f8f5b", "", "",
                            listOf(SiteChapter(1, "কোষ", "kosh", true, "class-9/biology/section-1/kosh", "কোষের গল্প")),
                        )
                    ),
                )
            ),
        )
        val parts = mapOf("class-9/biology/section-1/kosh" to listOf("intro"))
        val diff = SiteContent.compare(bundled(), site, parts, parts)
        assertFalse(diff.hasChanges)
        assertFalse(diff.dateChanged)
        assertTrue(diff.changedKeys.isEmpty())
    }

    @Test fun mergeAddsChaptersAndBooksButKeepsIndexesAndMeta() {
        val base = bundled()
        base.setMeta(mapOf("class-9/biology/section-1/kosh" to SizeMeta(0.3, 0.5, emptySet())))
        val merged = SiteContent.merge(base, site())

        // existing chapter keeps its key and size estimate
        val kosh = merged.chapterByKey["class-9/biology/section-1/kosh"]
        assertNotNull(kosh)
        assertEquals("কোষ", kosh!!.title)
        assertEquals(0.5, merged.metaFor("class-9/biology/section-1/kosh").videoMb, 1e-9)

        // the not-ready chapter became ready with its new key
        val bibhajon = merged.chapterByKey["class-9/biology/section-2/bibhajon"]
        assertNotNull(bibhajon)
        assertTrue(bibhajon!!.ready)
        assertTrue(merged.chapters.any { it.slug == "bibhajon" && it.title == "কোষ বিভাজন" })

        // brand-new chapter and brand-new book show up, with fresh book indexes
        assertNotNull(merged.chapterByKey["class-9/biology/section-3/notun"])
        val chem = merged.books.firstOrNull { it.slug == "chemistry" }
        assertNotNull(chem)
        assertEquals(11, chem!!.index)
        assertEquals(1, chem.chapters.size)
        assertEquals("class-9/chemistry/section-1/condition", chem.chapters[0].key)
        assertEquals("chemistry", chem.chapters[0].key.split('/')[1])

        // bundled book keeps its original index (stable ids for the search index/covers)
        assertEquals(10, merged.books.first { it.slug == "biology" }.index)
        // site's newer stamp wins
        assertEquals("2026-12-15", merged.updated)
    }
}
