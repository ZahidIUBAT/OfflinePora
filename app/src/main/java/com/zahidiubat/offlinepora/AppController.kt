package com.zahidiubat.offlinepora

import android.app.Application
import android.content.Context
import android.graphics.BitmapFactory
import android.util.LruCache
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import com.zahidiubat.offlinepora.core.Catalog
import com.zahidiubat.offlinepora.core.ContentDiff
import com.zahidiubat.offlinepora.core.SearchIndex
import com.zahidiubat.offlinepora.core.SiteContent
import com.zahidiubat.offlinepora.core.UiLang
import com.zahidiubat.offlinepora.core.tr
import com.zahidiubat.offlinepora.data.ChapterDownloader
import com.zahidiubat.offlinepora.data.ChapterManifest
import com.zahidiubat.offlinepora.data.ChapterResult
import com.zahidiubat.offlinepora.data.ChapterStore
import com.zahidiubat.offlinepora.data.DownloadMode
import com.zahidiubat.offlinepora.data.DownloadProgress
import com.zahidiubat.offlinepora.data.Net
import com.zahidiubat.offlinepora.data.ReleaseInfo
import com.zahidiubat.offlinepora.data.Site
import com.zahidiubat.offlinepora.data.SiteJson
import com.zahidiubat.offlinepora.data.UpdateState
import com.zahidiubat.offlinepora.data.Updater
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

/** State of the "check the site for new content" action. */
sealed interface SiteCheckState {
    data object Idle : SiteCheckState
    data object Checking : SiteCheckState
    data class Result(val diff: ContentDiff, val at: Long) : SiteCheckState
    data class Failed(val message: String) : SiteCheckState
}

/** Application-wide state holder: catalog, installed chapters, download queue, search, updater. */
class AppController(private val app: Application) {
    val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    val store = ChapterStore(app)
    private val assets = com.zahidiubat.offlinepora.data.Assets(app)
    private val updater = Updater(app)
    private val prefs = app.getSharedPreferences("offlinepora", Context.MODE_PRIVATE)

    // ---- catalog / search (loaded off the main thread) ----
    /** The catalog in force: the bundled one plus anything the site check found. */
    var catalog by mutableStateOf<Catalog?>(null)
        private set
    var searchIndex by mutableStateOf<SearchIndex?>(null)
        private set
    var loadError by mutableStateOf<String?>(null)
        private set
    private var bundledCatalog: Catalog? = null
    private var baseSearchIndex: SearchIndex? = null
    private var bundledParts: Map<String, List<String>> = emptyMap()
    private var mergedParts: Map<String, List<String>> = emptyMap() // parts of chapters the site added
    /** Site catalog additions cached on disk (from the last "check site" run). */
    private var siteAdditions: com.zahidiubat.offlinepora.core.SiteCatalog? = null

    // ---- english labels from the site's translation table ----
    var classEnglish: Map<Int, String> = emptyMap()
        private set
    var bookEnglish: Map<Int, String> = emptyMap()
        private set

    // ---- installed chapters & active downloads ----
    val installed = mutableStateMapOf<String, ChapterManifest>()
    val progress = mutableStateMapOf<String, DownloadProgress>()
    val errors = mutableStateMapOf<String, String>()
    private val queue = ArrayDeque<Pair<String, DownloadMode>>()
    private var workerRunning = false

    // ---- updater ----
    var updateState by mutableStateOf<UpdateState>(UpdateState.Idle)
        private set
    var lastUpdateCheckAt by mutableStateOf(0L)
        private set

    // ---- site content check ----
    var siteCheck by mutableStateOf<SiteCheckState>(SiteCheckState.Idle)
        private set
    var lastSiteCheckAt by mutableStateOf(0L)
        private set
    /** How many chapters/books the last successful site check found (0 when nothing new). */
    var siteChangesFound by mutableStateOf(0)
        private set

    // ---- preferences ----
    var defaultMode: DownloadMode
        get() = DownloadMode.fromId(prefs.getString("default_mode", "video"))
        set(v) { prefs.edit().putString("default_mode", v.id).apply() }

    var autoUpdate: Boolean
        get() = prefs.getBoolean("auto_update", true)
        set(v) { prefs.edit().putBoolean("auto_update", v).apply() }

    /** App UI language: Bangla (default) or English. */
    var uiEnglish: Boolean
        get() = prefs.getBoolean("ui_english", false)
        set(v) {
            prefs.edit().putBoolean("ui_english", v).apply()
            UiLang.english = v
        }

    private fun setUiEnglishSilently(v: Boolean) {
        UiLang.english = v
    }

    init {
        setUiEnglishSilently(prefs.getBoolean("ui_english", false))
        refreshInstalled()
        scope.launch {
            val loaded = withContext(Dispatchers.IO) {
                try {
                    val bundled = assets.catalog
                    val idx = assets.search
                    val parts = idx.chapters.associate { ch -> ch.key to ch.parts.map { it.first } }
                    val enClasses = assets.classEnglish
                    val enBooks = assets.bookEnglish
                    LoadedData(bundled, idx, parts, enClasses, enBooks, null)
                } catch (e: Exception) {
                    LoadedData(
                        null, null, emptyMap(), emptyMap(), emptyMap(),
                        e.message ?: "Data did not load",
                    )
                }
            }
            val bundled = loaded.catalog
            if (bundled != null && loaded.index != null) {
                bundledCatalog = bundled
                baseSearchIndex = loaded.index
                bundledParts = loaded.parts
                mergedParts = emptyMap()
                siteAdditions = null
                applyCacheToCatalog()
                classEnglish = loaded.classEnglish
                bookEnglish = loaded.bookEnglish
                catalog = mergedCatalog()
                searchIndex = baseSearchIndex
            } else {
                loadError = loaded.error
            }
            if (autoUpdate) checkUpdate(silent = true)
            if (savedSiteCheckAt() > 0) lastSiteCheckAt = savedSiteCheckAt()
        }
    }

    private class LoadedData(
        val catalog: Catalog?,
        val index: SearchIndex?,
        val parts: Map<String, List<String>>,
        val classEnglish: Map<Int, String>,
        val bookEnglish: Map<Int, String>,
        val error: String?,
    )

    /**
     * The catalog shown to the user. Bundled data plus the cached site additions, and any
     * chapters/books that appeared since the last site check.
     */
    private fun mergedCatalog(): Catalog {
        val base = bundledCatalog ?: return Catalog("", "", emptyList())
        val additions = siteAdditions
        return if (additions == null) base else SiteContent.merge(base, additions)
    }

    private fun applyCacheToCatalog() {
        val cached = loadSiteCache()
        siteAdditions = cached?.catalog
        if (cached != null) {
            mergedParts = cached.parts
        }
    }

    private data class SiteCache(
        val catalog: com.zahidiubat.offlinepora.core.SiteCatalog,
        val parts: Map<String, List<String>>,
        val checkedAt: Long,
    )

    private fun siteCacheDir(): File = File(app.filesDir, "site")

    private fun loadSiteCache(): SiteCache? {
        return try {
            val dir = siteCacheDir()
            val catFile = File(dir, "catalog.json")
            val partsFile = File(dir, "parts.json")
            if (!catFile.exists()) return null
            val cat = SiteJson.parseCatalog(catFile.readText()) ?: return null
            val parts = if (partsFile.exists()) SiteJson.parseParts(partsFile.readText()) else emptyMap()
            SiteCache(cat, parts, prefs.getLong("site_check_at", 0L))
        } catch (_: Exception) {
            null
        }
    }

    private fun savedSiteCheckAt(): Long = prefs.getLong("site_check_at", 0L)

    private fun saveSiteCache(catalogText: String, partsText: String, at: Long) {
        try {
            val dir = siteCacheDir().apply { mkdirs() }
            File(dir, "catalog.json").writeText(catalogText)
            File(dir, "parts.json").writeText(partsText)
            prefs.edit().putLong("site_check_at", at).apply()
        } catch (_: Exception) {
        }
    }

    fun partsFor(key: String): List<String> {
        mergedParts[key]?.let { if (it.isNotEmpty()) return it }
        return assets.partsFor(key)
    }

    fun refreshInstalled() {
        val all = store.loadAll()
        installed.clear()
        installed.putAll(all)
    }

    // ---------------- downloads ----------------

    /**
     * Queue chapters for download. A chapter that is already on the phone in the same mode is
     * skipped unless [force] is set — that is how "download again" (to fetch missing or
     * changed parts) and the site-update refresh ask for a fresh copy.
     */
    fun enqueue(keys: List<String>, mode: DownloadMode, force: Boolean = false) {
        val todo = keys.filter { it.isNotEmpty() && com.zahidiubat.offlinepora.core.SitePaths.isValidChapterKey(it) }
        if (todo.isEmpty()) return
        for (k in todo) {
            errors.remove(k)
            if (!queue.any { it.first == k } && (force || installed[k]?.mode != mode)) {
                queue.addLast(k to mode)
            }
        }
        if (!workerRunning) {
            workerRunning = true
            scope.launch { runQueue() }
        }
    }

    private suspend fun runQueue() {
        val cat = catalog ?: run {
            // catalog not loaded yet: wait briefly
            withContext(Dispatchers.IO) {
                var waited = 0
                while (catalog == null && waited < 5000) {
                    Thread.sleep(100); waited += 100
                }
            }
            catalog
        }
        if (cat == null) {
            workerRunning = false
            return
        }
        val downloader = ChapterDownloader(store, cat) { key -> partsFor(key) }
        while (queue.isNotEmpty()) {
            val (key, mode) = queue.removeFirst()
            progress[key] = DownloadProgress(key, 0, 1, 0)
            var lastPost = 0L
            val result = downloader.download(key, mode) { p ->
                val now = System.currentTimeMillis()
                if (now - lastPost > 120 || p.fraction >= 1f) {
                    lastPost = now
                    // Posted from an IO thread: apply on main, and only while this download is
                    // still the one shown in the queue (a late callback must not resurrect a
                    // finished/removed entry).
                    scope.launch { if (progress.containsKey(key)) progress[key] = p }
                }
            }
            progress.remove(key)
            when (result) {
                is ChapterResult.Ok -> {
                    installed[key] = result.manifest
                    errors.remove(key)
                }
                is ChapterResult.Failed -> {
                    // A failed download wipes the chapter folder (see ChapterDownloader), so the
                    // old manifest is gone too: keep the UI state in step with the disk.
                    installed.remove(key)
                    errors[key] = result.message
                }
            }
        }
        workerRunning = false
    }

    fun cancelQueue() {
        queue.clear()
        progress.clear()
    }

    fun deleteChapter(key: String) {
        store.delete(key)
        installed.remove(key)
        errors.remove(key)
    }

    fun deleteAll() {
        store.deleteAll()
        installed.clear()
        errors.clear()
    }

    // ---------------- updater ----------------

    fun checkUpdate(silent: Boolean = false) {
        if (updateState is UpdateState.Checking || updateState is UpdateState.Downloading) return
        updateState = UpdateState.Checking
        scope.launch {
            val state = withContext(Dispatchers.IO) { updater.check() }
            lastUpdateCheckAt = System.currentTimeMillis()
            updateState = if (silent && state is UpdateState.Failed) UpdateState.Idle else state
        }
    }

    fun downloadUpdate() {
        val st = updateState
        if (st !is UpdateState.Available) return
        val rel: ReleaseInfo = st.release
        updateState = UpdateState.Downloading(rel, 0, rel.size)
        scope.launch {
            var lastPost = 0L
            val file = withContext(Dispatchers.IO) {
                updater.download(rel) { done, total ->
                    val now = System.currentTimeMillis()
                    if (now - lastPost > 80 || done == total) {
                        lastPost = now
                        scope.launch { updateState = UpdateState.Downloading(rel, done, total) }
                    }
                }
            }
            updateState = if (file != null) UpdateState.ReadyToInstall(rel, file)
            else UpdateState.Failed(tr("ডাউনলোড ব্যর্থ — আবার চেষ্টা করো", "Download failed — try again"))
        }
    }

    fun installUpdate() {
        val st = updateState
        val rel: ReleaseInfo
        val apk: File
        when (st) {
            is UpdateState.ReadyToInstall -> { rel = st.release; apk = st.apk }
            is UpdateState.InstallBlocked -> { rel = st.release; apk = st.apk }
            else -> return
        }
        if (!updater.canInstallPackages()) {
            updateState = UpdateState.InstallBlocked(rel, apk)
            return
        }
        if (!updater.install(apk)) {
            updateState = UpdateState.Failed(tr("ইনস্টলার খোলা যায়নি", "The installer could not be opened"))
        }
    }

    fun openInstallPermissionSettings() {
        updater.openInstallPermissionSettings()
    }

    fun dismissUpdate() {
        updateState = UpdateState.Idle
    }

    // ---------------- site content check ----------------

    /**
     * Ask porashona.bd for its current catalog and parts list, compare with what the app
     * knows, and remember anything new so it shows up immediately (and survives restarts).
     */
    fun checkSiteContent() {
        if (siteCheck is SiteCheckState.Checking) return
        siteCheck = SiteCheckState.Checking
        scope.launch {
            val res = withContext(Dispatchers.IO) { fetchAndCompare() }
            when (res) {
                is SiteFetch.Ok -> {
                    val now = System.currentTimeMillis()
                    saveSiteCache(res.catalogText, res.partsText, now)
                    siteAdditions = res.site
                    mergedParts = res.parts
                    val base = bundledCatalog
                    if (base != null) {
                        val merged = SiteContent.merge(base, res.site)
                        catalog = merged
                        rebuildSearch(base, merged)
                    }
                    lastSiteCheckAt = now
                    val diff = res.diff
                    siteChangesFound = diff.newChapters.size + diff.newlyReady.size + diff.partChanges.size + diff.newBooks.size
                    siteCheck = SiteCheckState.Result(diff, now)
                }
                is SiteFetch.Offline -> {
                    siteCheck = SiteCheckState.Failed(
                        tr(
                            "সাইটের সঙ্গে যোগাযোগ করা গেল না — ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করো",
                            "Could not reach the website — check your internet connection and try again",
                        )
                    )
                }
                is SiteFetch.NotFound -> {
                    siteCheck = SiteCheckState.Failed(
                        tr(
                            "সাইটের সূচি এখন পাওয়া যাচ্ছে না",
                            "The website's catalog is not available right now",
                        )
                    )
                }
            }
        }
    }

    private sealed interface SiteFetch {
        data class Ok(
            val site: com.zahidiubat.offlinepora.core.SiteCatalog,
            val parts: Map<String, List<String>>,
            val catalogText: String,
            val partsText: String,
            val diff: ContentDiff,
        ) : SiteFetch
        data object NotFound : SiteFetch
        data object Offline : SiteFetch
    }

    private fun fetchAndCompare(): SiteFetch {
        val catRes = Net.get("${Site.SITE_HOST}/shared/data/catalog.json?ts=${System.currentTimeMillis()}", timeoutMs = 25000)
        if (catRes.status == 0) return SiteFetch.Offline
        if (catRes.status != 200) return SiteFetch.NotFound
        val catText = String(catRes.bytes, Charsets.UTF_8)
        val site = SiteJson.parseCatalog(catText) ?: return SiteFetch.NotFound
        val partsRes = Net.get("${Site.SITE_HOST}/shared/data/parts.json?ts=${System.currentTimeMillis()}", timeoutMs = 25000)
        val partsText = if (partsRes.status == 200) String(partsRes.bytes, Charsets.UTF_8) else ""
        val siteParts = if (partsText.isNotEmpty()) SiteJson.parseParts(partsText) else emptyMap()
        val base = bundledCatalog ?: return SiteFetch.NotFound
        val diff = SiteContent.compare(base, site, bundledParts, siteParts)
        return SiteFetch.Ok(site, siteParts, catText, partsText, diff)
    }

    /**
     * Site search index plus any chapters/books the site added since the bundle was built,
     * so search finds new content too. Bundled records keep their original order/ids.
     */
    private fun rebuildSearch(base: Catalog, merged: Catalog) {
        val old = baseSearchIndex ?: return
        val known = base.chapterByKey.keys
        val oldBooks = old.books.associateBy { "${it.cls.n}/${it.slug}" }
        val classByN = merged.classes.associateBy { it.n }
        val searchBooks = old.books.toMutableList()
        for (b in merged.books) {
            val key = "${b.cls}/${b.slug}"
            if (oldBooks.containsKey(key)) continue
            val cls = classByN[b.cls] ?: continue
            searchBooks.add(
                com.zahidiubat.offlinepora.core.SearchBook(
                    index = b.index,
                    cls = com.zahidiubat.offlinepora.core.SearchClass(cls.n, cls.label),
                    slug = b.slug,
                    title = b.title,
                )
            )
        }
        val chapters = old.chapters.toMutableList()
        val records = old.records.toMutableList()
        var nextChapterIndex = chapters.size
        val siteParts = mergedParts
        for (ch in merged.chapterByKey.values) {
            if (known.contains(ch.key)) continue
            val book = merged.bookByIndex[ch.bookIndex] ?: continue
            val cls = classByN[book.cls] ?: continue
            val sb = searchBooks.firstOrNull { it.index == book.index }
                ?: com.zahidiubat.offlinepora.core.SearchBook(
                    book.index,
                    com.zahidiubat.offlinepora.core.SearchClass(cls.n, cls.label),
                    book.slug,
                    book.title,
                )
            val parts = (siteParts[ch.key] ?: emptyList()).map { it to it.replace('-', ' ') }
            val idx = nextChapterIndex++
            val sc = com.zahidiubat.offlinepora.core.SearchChapter(
                index = idx,
                book = sb,
                n = ch.n,
                key = ch.key,
                title = ch.title,
                blurb = ch.blurb,
                label = tr("অধ্যায়", "Chapter") + " " + ch.n,
                parts = parts,
            )
            chapters.add(sc)
            val slugWords = ch.key.substringAfterLast('/').replace('-', ' ')
            val ctx = com.zahidiubat.offlinepora.core.Fold.fold(
                "${sb.cls.label} ${sb.cls.n} class ${sb.title} ${sb.slug} ${ch.title} $slugWords"
            )
            records.add(
                com.zahidiubat.offlinepora.core.SearchRecord(
                    0, idx, 0, ch.title, "",
                    com.zahidiubat.offlinepora.core.Fold.fold("${ch.title} $slugWords"),
                    com.zahidiubat.offlinepora.core.Fold.fold(ch.blurb),
                    ctx,
                )
            )
            parts.forEachIndexed { pi, p ->
                val label = p.second
                records.add(
                    com.zahidiubat.offlinepora.core.SearchRecord(
                        1, idx, pi, label, "",
                        com.zahidiubat.offlinepora.core.Fold.fold("$label ${p.first.replace('-', ' ')}"),
                        "", ctx,
                    )
                )
            }
        }
        searchIndex = com.zahidiubat.offlinepora.core.SearchIndex(
            classes = old.classes,
            books = searchBooks,
            chapters = chapters,
            records = records,
        )
    }

    /** English label for a class number (falls back to the Bangla label). */
    fun classLabelEn(n: Int, fallback: String): String = classEnglish[n] ?: fallback

    /** English label for a book (falls back to its original title). */
    fun bookTitleEn(index: Int, fallback: String): String = bookEnglish[index] ?: fallback

    // ---------------- cover images ----------------

    private val coverCache = LruCache<String, ImageBitmap>(48)

    suspend fun loadCover(name: String): ImageBitmap? {
        if (name.isEmpty()) return null
        coverCache.get(name)?.let { return it }
        val bmp = withContext(Dispatchers.IO) {
            try {
                app.assets.open("covers/$name.webp").use { input ->
                    BitmapFactory.decodeStream(input)?.asImageBitmap()
                }
            } catch (e: Exception) {
                null
            }
        }
        if (bmp != null) coverCache.put(name, bmp)
        return bmp
    }
}
