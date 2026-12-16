package com.zahidiubat.offlinepora.core

/**
 * Finds every reference a lesson file can pull in, mirroring what tools/probe.py learned
 * about the porashona.bd corpus. Pure text processing — unit-testable on the JVM.
 */
object RefExtractor {
    private val HTML_ATTR = Regex("""(?:src|href|poster|data-src)=["']([^"']+)["']""")
    private val JS_IMPORT = Regex("""(?:from\s*|import\s*\(\s*|import\s+)['"]([^'"]+)['"]""")
    private val JS_ASSET = Regex(
        """['"`]([^'"`\s<>]+\.(?:mp3|m4a|ogg|wav|webm|mp4|png|jpe?g|webp|gif|svg|woff2?|json|glb|gltf|css|js|vtt))(?:\?[^'"`]*)?['"`]"""
    )
    private val VOICE_CLIP = Regex("""['"]([A-Za-z0-9_][A-Za-z0-9_.-]*\.(?:m4a|mp3|ogg|wav))['"]""")
    private val CSS_URL = Regex("""url\(\s*['"]?([^'")]+)['"]?\s*\)""")
    private val CSS_IMPORT = Regex("""@import\s+(?:url\()?['"]?([^'")\s;]+)""")

    enum class Kind { HTML, JS, CSS }

    fun kindOf(path: String): Kind? = when (SitePaths.extension(path)) {
        "html", "htm" -> Kind.HTML
        "js", "mjs" -> Kind.JS
        "css" -> Kind.CSS
        // Lesson pages (/book/<chapter>/lesson/<part>) have no file extension.
        else -> if (SitePaths.isLessonPage(path)) Kind.HTML else null
    }

    /** Raw reference strings found inside [text]; resolution is the caller's job. */
    fun rawRefs(kind: Kind, path: String, text: String): Set<String> {
        val out = LinkedHashSet<String>()
        when (kind) {
            Kind.HTML -> HTML_ATTR.findAll(text).forEach { out.add(it.groupValues[1]) }
            Kind.JS -> {
                JS_IMPORT.findAll(text).forEach { out.add(it.groupValues[1]) }
                val isVoice = path.endsWith("/voice.js")
                JS_ASSET.findAll(text).forEach { m ->
                    val v = m.groupValues[1]
                    if (isVoice && !v.contains('/') && SitePaths.isMedia(v)) out.add("./voice/$v") else out.add(v)
                }
                if (isVoice) VOICE_CLIP.findAll(text).forEach { out.add("./voice/" + it.groupValues[1]) }
            }
            Kind.CSS -> {
                CSS_URL.findAll(text).forEach { out.add(it.groupValues[1]) }
                CSS_IMPORT.findAll(text).forEach { out.add(it.groupValues[1]) }
            }
        }
        return out
    }

    /**
     * Resolve every raw reference in [text] to site paths (dropping external hosts,
     * fragments, bare module specifiers and template-literal fragments).
     */
    fun sitePaths(kind: Kind, path: String, text: String): Set<String> {
        val out = LinkedHashSet<String>()
        for (raw in rawRefs(kind, path, text)) {
            when (val r = SitePaths.resolve(path, raw)) {
                is Ref.Site -> out.add(r.path)
                else -> {}
            }
        }
        return out
    }
}
