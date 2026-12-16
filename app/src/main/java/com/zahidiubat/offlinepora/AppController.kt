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
import com.zahidiubat.offlinepora.core.SearchIndex
import com.zahidiubat.offlinepora.data.ChapterDownloader
import com.zahidiubat.offlinepora.data.ChapterManifest
import com.zahidiubat.offlinepora.data.ChapterResult
import com.zahidiubat.offlinepora.data.ChapterStore
import com.zahidiubat.offlinepora.data.DownloadMode
import com.zahidiubat.offlinepora.data.DownloadProgress
import com.zahidiubat.offlinepora.data.ReleaseInfo
import com.zahidiubat.offlinepora.data.UpdateState
import com.zahidiubat.offlinepora.data.Updater
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File

/** Application-wide state holder: catalog, installed chapters, download queue, search, updater. */
class AppController(private val app: Application) {
    val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
    val store = ChapterStore(app)
    private val assets = com.zahidiubat.offlinepora.data.Assets(app)
    private val updater = Updater(app)
    private val prefs = app.getSharedPreferences("offlinepora", Context.MODE_PRIVATE)

    // ---- catalog / search (loaded off the main thread) ----
    var catalog by mutableStateOf<Catalog?>(null)
        private set
    var searchIndex by mutableStateOf<SearchIndex?>(null)
        private set
    var loadError by mutableStateOf<String?>(null)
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

    // ---- preferences ----
    var defaultMode: DownloadMode
        get() = DownloadMode.fromId(prefs.getString("default_mode", "video"))
        set(v) { prefs.edit().putString("default_mode", v.id).apply() }

    var autoUpdate: Boolean
        get() = prefs.getBoolean("auto_update", true)
        set(v) { prefs.edit().putBoolean("auto_update", v).apply() }

    init {
        refreshInstalled()
        scope.launch {
            val loaded = withContext(Dispatchers.IO) {
                try {
                    val cat = assets.catalog
                    val idx = assets.search
                    Triple(cat, idx, null as String?)
                } catch (e: Exception) {
                    Triple(null, null, e.message ?: "ডেটা লোড হয়নি")
                }
            }
            catalog = loaded.first ?: catalog
            searchIndex = loaded.second ?: searchIndex
            loadError = loaded.third
            if (autoUpdate) checkUpdate(silent = true)
        }
    }

    fun partsFor(key: String): List<String> = assets.partsFor(key)

    fun refreshInstalled() {
        val all = store.loadAll()
        installed.clear()
        installed.putAll(all)
    }

    // ---------------- downloads ----------------

    fun enqueue(keys: List<String>, mode: DownloadMode) {
        val todo = keys.filter { it.isNotEmpty() && com.zahidiubat.offlinepora.core.SitePaths.isValidChapterKey(it) }
        if (todo.isEmpty()) return
        for (k in todo) {
            errors.remove(k)
            if (!queue.any { it.first == k } && installed[k]?.mode != mode) {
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
        val downloader = ChapterDownloader(store, cat) { key -> assets.partsFor(key) }
        while (queue.isNotEmpty()) {
            val (key, mode) = queue.removeFirst()
            progress[key] = DownloadProgress(key, 0, 1, 0)
            var lastPost = 0L
            val result = downloader.download(key, mode) { p ->
                val now = System.currentTimeMillis()
                if (now - lastPost > 120 || p.fraction >= 1f) {
                    lastPost = now
                    scope.launch { progress[key] = p }
                }
            }
            progress.remove(key)
            when (result) {
                is ChapterResult.Ok -> {
                    installed[key] = result.manifest
                    errors.remove(key)
                }
                is ChapterResult.Failed -> errors[key] = result.message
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
            else UpdateState.Failed("ডাউনলোড ব্যর্থ — আবার চেষ্টা করুন")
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
            updateState = UpdateState.Failed("ইনস্টলার খোলা যায়নি")
        }
    }

    fun openInstallPermissionSettings() {
        updater.openInstallPermissionSettings()
    }

    fun dismissUpdate() {
        updateState = UpdateState.Idle
    }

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
