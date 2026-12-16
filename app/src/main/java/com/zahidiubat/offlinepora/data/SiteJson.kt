package com.zahidiubat.offlinepora.data

import com.zahidiubat.offlinepora.core.SiteBook
import com.zahidiubat.offlinepora.core.SiteCatalog
import com.zahidiubat.offlinepora.core.SiteChapter
import com.zahidiubat.offlinepora.core.SiteClass
import com.zahidiubat.offlinepora.core.SiteContent
import org.json.JSONObject

/**
 * Parsers for the website's own catalog feeds:
 *   /shared/data/catalog.json  { site, updated, classes: [ { n, label, age, books: [ { slug, title, icon,
 *                                color, cover, track, chapters: [ { n, title, slug, ready, path, blurb } ] } ] } ] }
 *   /shared/data/parts.json    { "<chapter key>": [ "<part slug>", … ], … }
 */
object SiteJson {
    private fun str(o: JSONObject, key: String): String = if (o.isNull(key)) "" else o.optString(key)

    fun parseCatalog(text: String): SiteCatalog? {
        return try {
            val root = JSONObject(text)
            val classes = ArrayList<SiteClass>()
            val rootClasses = root.optJSONArray("classes") ?: return null
            for (i in 0 until rootClasses.length()) {
                val c = rootClasses.optJSONObject(i) ?: continue
                val books = ArrayList<SiteBook>()
                val jb = c.optJSONArray("books") ?: org.json.JSONArray()
                for (j in 0 until jb.length()) {
                    val b = jb.optJSONObject(j) ?: continue
                    val chapters = ArrayList<SiteChapter>()
                    val jc = b.optJSONArray("chapters") ?: org.json.JSONArray()
                    for (k in 0 until jc.length()) {
                        val ch = jc.optJSONObject(k) ?: continue
                        chapters.add(
                            SiteChapter(
                                n = ch.optInt("n"),
                                title = str(ch, "title"),
                                slug = str(ch, "slug"),
                                ready = ch.optBoolean("ready"),
                                key = SiteContent.chapterKeyOf(str(ch, "path")),
                                blurb = str(ch, "blurb"),
                            )
                        )
                    }
                    books.add(
                        SiteBook(
                            slug = str(b, "slug"),
                            title = str(b, "title"),
                            icon = str(b, "icon"),
                            color = str(b, "color"),
                            cover = str(b, "cover"),
                            track = str(b, "track"),
                            chapters = chapters,
                        )
                    )
                }
                classes.add(SiteClass(c.optInt("n"), str(c, "label"), str(c, "age"), books))
            }
            SiteCatalog(site = str(root, "site"), updated = str(root, "updated"), classes = classes)
        } catch (e: Exception) {
            null
        }
    }

    fun parseParts(text: String): Map<String, List<String>> {
        val out = HashMap<String, List<String>>()
        try {
            val root = JSONObject(text)
            val it = root.keys()
            while (it.hasNext()) {
                val key = it.next()
                val arr = root.optJSONArray(key) ?: continue
                val list = ArrayList<String>(arr.length())
                for (i in 0 until arr.length()) {
                    val s = arr.optString(i)
                    if (s.isNotEmpty()) list.add(s)
                }
                if (list.isNotEmpty()) out[key] = list
            }
        } catch (_: Exception) {
        }
        return out
    }
}
