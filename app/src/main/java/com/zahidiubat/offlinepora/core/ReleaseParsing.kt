package com.zahidiubat.offlinepora.core

/**
 * Pure text helpers for the in-app updater's fallback paths. The GitHub REST API is the
 * preferred source (one small JSON response), but it only allows 60 anonymous requests
 * per hour per IP — and mobile carriers share one IP among thousands of phones. When the
 * API is rate-limited the updater falls back to plain github.com pages:
 *   • https://github.com/<repo>/releases/latest  → redirects to .../releases/tag/vX.Y.Z
 *   • https://github.com/<repo>/releases/expanded_assets/vX.Y.Z → the asset list (name + link)
 *   • https://github.com/<repo>/releases.atom    → the release notes (Atom feed)
 * Everything here is plain string processing so it can be unit-tested on the JVM.
 */
object ReleaseParsing {
    private val TAG_IN_URL = Regex("""/releases/tag/([^/?#]+)""")
    private val ENTRY = Regex("""<entry\b[^>]*>(.*?)</entry>""", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
    private val LINK_WITH_HREF = Regex("""<link\b[^>]*\bhref="([^"]+)""", RegexOption.IGNORE_CASE)
    private val TITLE = Regex("""<title[^>]*>(.*?)</title>""", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
    private val CONTENT = Regex("""<content[^>]*>(.*?)</content>""", setOf(RegexOption.DOT_MATCHES_ALL, RegexOption.IGNORE_CASE))
    private val UPDATED = Regex("""<updated>(.*?)</updated>""", RegexOption.IGNORE_CASE)
    private val ASSET_HREF = Regex("""href="([^"]*?/releases/download/[^"]+)""", RegexOption.IGNORE_CASE)
    private val HUMAN_SIZE = Regex("""(\d+(?:\.\d+)?)\s*(Bytes|KB|MB|GB)""")
    private val TAG_NAME = Regex("""^[vV]?(\d+(?:\.\d+)*)$""")

    data class AtomEntry(val tag: String, val title: String, val notes: String, val updated: String)
    data class AssetRef(val name: String, val href: String)

    /** "https://github.com/o/r/releases/tag/v0.2.0" → "v0.2.0" */
    fun tagFromReleaseUrl(url: String): String? {
        val m = TAG_IN_URL.find(url) ?: return null
        val tag = m.groupValues[1].trim()
        return if (TAG_NAME.matches(tag)) tag else null
    }

    /** "v0.2.0" → "0.2.0" */
    fun versionOfTag(tag: String): String = tag.trim().trimStart('v', 'V')

    /** True when [s] looks like a version tag such as "v0.2.0" (or plain "0.2.0"). */
    fun isValidTag(s: String): Boolean = TAG_NAME.matches(s.trim())

    fun xmlUnescape(s: String): String {
        if (!s.contains('&')) return s
        var out = s
        out = out.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&apos;", "'")
        out = out.replace(Regex("&#x([0-9a-fA-F]+);")) { m ->
            m.groupValues[1].toIntOrNull(16)?.let { String(Character.toChars(it)) } ?: m.value
        }
        out = out.replace(Regex("&#(\\d+);")) { m ->
            m.groupValues[1].toIntOrNull()?.let { String(Character.toChars(it)) } ?: m.value
        }
        out = out.replace("&nbsp;", " ").replace("&amp;", "&")
        return out
    }

    /** Turn a small HTML fragment (release notes) into readable plain text. */
    fun htmlToText(html: String): String {
        var s = xmlUnescape(xmlUnescape(html))
        s = s.replace(Regex("(?i)<br\\s*/?>"), "\n")
        s = s.replace(Regex("(?i)</(p|li|h[1-6]|div|tr|blockquote|pre)>"), "\n")
        s = s.replace(Regex("""<li\b[^>]*>""", RegexOption.IGNORE_CASE), "• ")
        s = s.replace(Regex("<[^>]+>"), "")
        s = xmlUnescape(s)
        return s.lines().map { it.trim() }.filter { it.isNotEmpty() }.joinToString("\n").trim()
    }

    /** First (newest) entry of a GitHub releases Atom feed. */
    fun parseAtomFirstEntry(xml: String): AtomEntry? {
        val entry = ENTRY.find(xml)?.groupValues?.get(1) ?: return null
        val link = LINK_WITH_HREF.find(entry)?.groupValues?.get(1) ?: return null
        val tag = tagFromReleaseUrl(link) ?: return null
        val title = xmlUnescape(TITLE.find(entry)?.groupValues?.get(1) ?: "").trim()
        val notes = htmlToText(CONTENT.find(entry)?.groupValues?.get(1) ?: "")
        val updated = (UPDATED.find(entry)?.groupValues?.get(1) ?: "").trim()
        return AtomEntry(tag, title, notes, updated)
    }

    /** Asset links (name + absolute href) from a releases/expanded_assets HTML fragment. */
    fun parseExpandedAssets(html: String, origin: String = "https://github.com"): List<AssetRef> {
        val out = ArrayList<AssetRef>()
        val seen = HashSet<String>()
        for (m in ASSET_HREF.findAll(html)) {
            var href = xmlUnescape(m.groupValues[1])
            if (href.startsWith("//")) href = "https:$href"
            else if (href.startsWith("/")) href = origin + href
            val name = href.substringBefore('?').substringAfterLast('/')
            if (name.isNotEmpty() && seen.add(href)) out.add(AssetRef(name, href))
        }
        return out
    }

    /** The APK asset of a release: prefers "OfflinePora-…-release.apk", else any .apk. */
    fun pickApkAsset(assets: List<AssetRef>): AssetRef? {
        val apks = assets.filter { it.name.lowercase().endsWith(".apk") }
        return apks.firstOrNull { it.name.lowercase().startsWith("offlinepora-") } ?: apks.firstOrNull()
    }

    /** "10.9 MB" → bytes (approximate; used only to show a size next to the download button). */
    fun parseHumanSize(text: String): Long {
        val m = HUMAN_SIZE.find(text) ?: return 0L
        val n = m.groupValues[1].toDoubleOrNull() ?: return 0L
        val unit = m.groupValues[2].lowercase()
        val mult = when (unit) {
            "gb" -> 1024.0 * 1024 * 1024
            "mb" -> 1024.0 * 1024
            "kb" -> 1024.0
            else -> 1.0
        }
        return (n * mult).toLong()
    }

    /** Size shown next to a specific asset name in the expanded_assets HTML (0 if not found). */
    fun assetSizeFromHtml(html: String, assetName: String): Long {
        val idx = html.indexOf(assetName)
        if (idx < 0) return 0L
        val window = html.substring(idx, minOf(html.length, idx + 2500))
        return parseHumanSize(window)
    }

}
