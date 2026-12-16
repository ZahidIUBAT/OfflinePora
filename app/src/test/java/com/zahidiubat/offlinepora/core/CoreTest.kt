package com.zahidiubat.offlinepora.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

class FoldTest {
    @Test fun foldsDigitsAndPunctuation() {
        assertEquals("1 2 3 ও ভগ্নাংশ", Fold.fold("  ১। ২? ৩ ,  ও   ভগ্নাংশ!! "))
    }

    @Test fun foldsBanglaLookalikes() {
        // ষ/শ/স all fold to শ, ণ/ন to ন
        assertEquals(Fold.fold("শ"), Fold.fold("ষ"))
        assertEquals(Fold.fold("শ"), Fold.fold("স"))
        assertEquals(Fold.fold("গণনা"), Fold.fold("গননা"))
        // ৎ folds to ত
        assertEquals(Fold.fold("হঠাৎ"), Fold.fold("হঠাত"))
    }

    @Test fun banglaDigitsBecomeAscii() {
        assertEquals("123", Fold.fold("১২৩"))
    }

    @Test fun dropsZwnj() {
        // ZWNJ is invisible to matching: both spellings fold identically
        assertEquals(Fold.fold("সংখ্যা"), Fold.fold("সং\u200Cখ্যা"))
    }

    @Test fun emptyAndNullAreEmpty() {
        assertEquals("", Fold.fold(null))
        assertEquals("", Fold.fold("   "))
    }

    @Test fun wordsDeduplicates() {
        assertEquals(listOf("ভগ্নাংশ", "ও", "দশমিক"), Fold.words("ভগ্নাংশ ও ভগ্নাংশ দশমিক"))
    }
}

class SitePathsTest {
    @Test fun resolvesRelativePaths() {
        val r = SitePaths.resolve(
            "/book/class-6/math/section-1/swabhabik/lesson/intro",
            "../assets/main.js"
        )
        assertTrue(r is Ref.Site)
        assertEquals("/book/class-6/math/section-1/swabhabik/assets/main.js", (r as Ref.Site).path)
    }

    @Test fun resolvesSharedFromDeepLessons() {
        val r = SitePaths.resolve(
            "/book/class-6/math/section-1/swabhabik/lesson/intro",
            "../../../../../../shared/css/base.css"
        )
        assertEquals("/shared/css/base.css", (r as Ref.Site).path)
    }

    @Test fun classifiesExternalHosts() {
        val r = SitePaths.resolve("/book/x/lesson/intro", "https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js")
        assertTrue(r is Ref.External)
        assertEquals("cdn.jsdelivr.net", (r as Ref.External).host)
    }

    @Test fun siteAbsoluteUrlIsSite() {
        val r = SitePaths.resolve("/x", "https://porashona.bd/shared/icons/icons.svg#i-play")
        assertEquals("/shared/icons/icons.svg", (r as Ref.Site).path)
    }

    @Test fun ignoresNonFetchSchemes() {
        assertEquals(Ref.Ignore, SitePaths.resolve("/x", "#main"))
        assertEquals(Ref.Ignore, SitePaths.resolve("/x", "data:image/png;base64,AAA"))
        assertEquals(Ref.Ignore, SitePaths.resolve("/x", "javascript:void(0)"))
        assertEquals(Ref.Ignore, SitePaths.resolve("/x", "\${url}5e.json"))
    }

    @Test fun chromePathsAreRecognised() {
        assertTrue(SitePaths.isChrome("/shared/js/search.js"))
        assertTrue(SitePaths.isChrome("/account/report.js"))
        assertTrue(SitePaths.isChrome("/api/me"))
        assertTrue(SitePaths.isChrome("/book/x/assets/video-prompt.js"))
        assertFalse(SitePaths.isChrome("/shared/js/lesson-kit.js"))
    }

    @Test fun chapterPartParses() {
        val p = SitePaths.chapterPart("/book/class-6/math/section-1/slug/lesson/intro")
        assertNotNull(p)
        assertEquals("class-6/math/section-1/slug", p!!.first)
        assertEquals("intro", p.second)
        assertNull(SitePaths.chapterPart("/shared/js/x.js"))
    }

    @Test fun joinCollapsesDotDot() {
        assertEquals("/a/c.js", SitePaths.join("/a/b/", "../c.js"))
        assertEquals("/book/x/assets/a.js", SitePaths.join("/book/x/lesson/", "../assets/a.js"))
    }

    @Test fun mediaAndExtensions() {
        assertTrue(SitePaths.isMedia("/x/assets/voice/abc.m4a"))
        assertFalse(SitePaths.isMedia("/x/assets/main.js"))
        assertEquals("js", SitePaths.extension("/a/b/main.js"))
        assertEquals("text/javascript", SitePaths.mimeOf("/a/b/main.js"))
        assertEquals("image/svg+xml", SitePaths.mimeOf("/shared/icons/icons.svg"))
    }

    @Test fun validChapterKeys() {
        assertTrue(SitePaths.isValidChapterKey("class-6/math/section-1/swabhabik-shongkhya-o-bhognangsho"))
        assertFalse(SitePaths.isValidChapterKey("class-6/math"))
        assertFalse(SitePaths.isValidChapterKey("constructor"))
    }
}

class RefExtractorTest {
    @Test fun htmlRefs() {
        val html = """<link rel="stylesheet" href="../assets/style.css"><script type="module" src="../assets/main.js"></script>
            <svg><use href="../../../../../../shared/icons/icons.svg#i-play"/></svg><a href="next-part">x</a>"""
        val paths = RefExtractor.sitePaths(
            RefExtractor.Kind.HTML,
            "/book/class-6/math/section-1/slug/lesson/intro",
            html,
        )
        assertTrue(paths.contains("/book/class-6/math/section-1/slug/assets/style.css"))
        assertTrue(paths.contains("/book/class-6/math/section-1/slug/assets/main.js"))
        assertTrue(paths.contains("/shared/icons/icons.svg"))
        assertTrue(paths.contains("/book/class-6/math/section-1/slug/lesson/next-part"))
    }

    @Test fun jsImportsAndStrings() {
        val js = """import { toBn } from '../../../../../../shared/js/lesson-kit.js';
            const CDN = { gsap: 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js' };
            const { initScene } = await import('./scene.js');
            import { speak } from '../../../../../../shared/js/en-voice.js';
            const VOICE = new URL('./voice/abc.m4a', import.meta.url);"""
        val paths = RefExtractor.sitePaths(
            RefExtractor.Kind.JS,
            "/book/class-6/english/section-1/slug/assets/main.js",
            js,
        )
        assertTrue(paths.contains("/shared/js/lesson-kit.js"))
        assertTrue(paths.contains("/book/class-6/english/section-1/slug/assets/scene.js"))
        assertTrue(paths.contains("/book/class-6/english/section-1/slug/assets/voice/abc.m4a"))
        assertFalse(paths.any { it.contains("gsap") })
    }

    @Test fun voiceMapClipsAreFound() {
        val js = """export default { "girl|Hello": {f:"81346393c44ft.m4a", d:7.28, w:[["Did",0.04]]} };"""
        val paths = RefExtractor.sitePaths(
            RefExtractor.Kind.JS,
            "/book/class-6/english/section-1/slug/assets/voice.js",
            js,
        )
        assertTrue(paths.contains("/book/class-6/english/section-1/slug/assets/voice/81346393c44ft.m4a"))
    }

    @Test fun cssUrlsAndImports() {
        val css = """@import url('https://fonts.googleapis.com/css2?family=Andika:wght@400;700&display=swap');
            @font-face { src: url(./files/x.woff2) format('woff2'); }"""
        val paths = RefExtractor.sitePaths(RefExtractor.Kind.CSS, "/book/c/assets/style.css", css)
        assertTrue(paths.contains("/book/c/assets/files/x.woff2"))
        assertFalse(paths.any { it.contains("googleapis") })
    }
}

class VersionTest {
    @Test fun comparesSemver() {
        assertTrue(Version.compare("0.2.0", "0.1.9") > 0)
        assertTrue(Version.compare("0.10.0", "0.9.9") > 0)
        assertEquals(0, Version.compare("1.0.0", "1.0.0"))
        assertEquals(0, Version.compare("1.0.0-debug", "1.0.0"))
        assertTrue(Version.compare("1.0.0", "1.0.1") < 0)
    }

    @Test fun shorterVersionsPadWithZero() {
        assertEquals(0, Version.compare("1.0", "1.0.0"))
        assertTrue(Version.compare("1.0.1", "1.0") > 0)
    }
}

class SearchTest {
    private fun index(): SearchIndex {
        val lines = sequenceOf(
            "C\t6\tষষ্ঠ শ্রেণি",
            "B\t0\t0\tmath\tগণিত",
            "H\t0\t0\t1\tclass-6/math/section-1/slug\tস্বাভাবিক সংখ্যা\tসংখ্যার গল্প\tঅধ্যায় ১",
            "P\t0\t0\tintro\tভূমিকা",
            "P\t0\t1\tbibhajyota\t১.৭: বিভাজ্যতা",
            "R\t0\t0\t0\tস্বাভাবিক সংখ্যা\t",
            "R\t1\t0\t1\t১.৭: বিভাজ্যতা\t",
            "R\t2\t0\t1\tবিভাজ্যতা: ২ ও ৫ দিয়ে ভাগ\tsec-bibhajyota",
        )
        return SearchParser.parse(lines).index
    }

    @Test fun findsChapterByTitle() {
        val hits = index().search("স্বাভাবিক")
        assertTrue(hits.isNotEmpty())
        assertEquals(0, hits[0].record.kind)
    }

    @Test fun findsPartByHeadingAndPartPrefix() {
        val idx = index()
        val a = idx.search("বিভাজ্যতা")
        assertTrue(a.isNotEmpty())
        // part heading (kind 2) should outrank or at least be present
        assertTrue(a.any { it.record.kind == 2 })
        val b = idx.search("ভাগ")
        assertTrue(b.isNotEmpty())
    }

    @Test fun foldsSpellingMistakes() {
        val idx = index()
        // "ভাগ্য" is a misspelling of ভাগ্য? use শ/ষ swap: "স্বাভাবিক" with ষ variant
        val normal = idx.search("স্বাভাবিক")
        val swapped = idx.search("ষ্বাভাবিক")
        assertTrue(normal.isNotEmpty())
        assertTrue(swapped.isNotEmpty())
    }

    @Test fun classFilterApplies() {
        val idx = index()
        assertTrue(idx.search("স্বাভাবিক", cls = 6).isNotEmpty())
        assertTrue(idx.search("স্বাভাবিক", cls = 9).isEmpty())
    }

    @Test fun emptyQueryGivesNothing() {
        assertTrue(index().search("  ").isEmpty())
    }
}

class SiteTest {
    @Test fun videoOnlyFiles() {
        assertTrue(com.zahidiubat.offlinepora.data.Site.isVideoOnly("/book/x/assets/scene.js"))
        assertTrue(com.zahidiubat.offlinepora.data.Site.isVideoOnly("/book/x/assets/audio/01.m4a"))
        assertTrue(com.zahidiubat.offlinepora.data.Site.isVideoOnly("/book/x/assets/demo.mp4"))
        assertFalse(com.zahidiubat.offlinepora.data.Site.isVideoOnly("/book/x/assets/main.js"))
        assertFalse(com.zahidiubat.offlinepora.data.Site.isVideoOnly("/book/x/assets/voice/a.m4a"))
    }
}
