package com.zahidiubat.offlinepora.data

import android.content.Context
import com.zahidiubat.offlinepora.core.Catalog
import com.zahidiubat.offlinepora.core.SearchIndex
import com.zahidiubat.offlinepora.core.SearchParser

/** Loads the bundled site data (catalog, size estimates, search index, English labels) from APK assets. */
class Assets(private val context: Context) {
    val catalog: Catalog by lazy {
        context.assets.open("site/catalog.tsv").bufferedReader(Charsets.UTF_8).useLines { lines ->
            Catalog.parse(lines)
        }.also { cat ->
            context.assets.open("site/meta.tsv").bufferedReader(Charsets.UTF_8).useLines { lines ->
                cat.setMeta(Catalog.parseMeta(lines))
            }
        }
    }

    val search: SearchIndex by lazy {
        val parsed = context.assets.open("site/search.tsv").bufferedReader(Charsets.UTF_8).useLines { lines ->
            SearchParser.parse(lines)
        }
        parsed.index
    }

    /** English labels from the site's own translation table: class n → label, book index → title. */
    val classEnglish: Map<Int, String> by lazy { loadEn("C") }
    val bookEnglish: Map<Int, String> by lazy { loadEn("B") }

    private fun loadEn(kind: String): Map<Int, String> {
        val out = HashMap<Int, String>()
        try {
            context.assets.open("site/en.tsv").bufferedReader(Charsets.UTF_8).useLines { lines ->
                for (line in lines) {
                    val f = line.split('\t')
                    if (f.size >= 3 && f[0] == kind) {
                        val id = f[1].toIntOrNull() ?: continue
                        out[id] = f[2]
                    }
                }
            }
        } catch (_: Exception) {
        }
        return out
    }

    /** Part slugs of a chapter, in order, from the search index's part rows. */
    fun partsFor(key: String): List<String> {
        val ch = search.chapters.firstOrNull { it.key == key } ?: return emptyList()
        return ch.parts.map { it.first }
    }
}
