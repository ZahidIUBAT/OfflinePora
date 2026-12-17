package com.zahidiubat.offlinepora.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.clickable
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.R
import com.zahidiubat.offlinepora.core.BookInfo
import com.zahidiubat.offlinepora.core.Catalog
import com.zahidiubat.offlinepora.core.ClassInfo
import com.zahidiubat.offlinepora.core.DownloadMode
import com.zahidiubat.offlinepora.core.tr

/**
 * The bookshelf: every class is a shelf — a horizontal row of book covers standing on a
 * wooden plank. Native Compose UI with staggered entrance animations; the cover art is the
 * site's own.
 */
@Composable
fun ShelfScreen(
    controller: AppController,
    onOpenBook: (BookInfo) -> Unit,
    onOpenSearch: () -> Unit,
    onOpenDownloads: () -> Unit,
    onOpenSettings: () -> Unit,
) {
    val catalog = controller.catalog
    var selectedClass by remember { mutableStateOf<Int?>(null) }
    // The book being long-pressed: opens the "download all chapters" sheet.
    var downloadTarget by remember { mutableStateOf<Pair<ClassInfo, BookInfo>?>(null) }
    val haptic = LocalHapticFeedback.current
    val onLongPressBook: (ClassInfo, BookInfo) -> Unit = { cl, book ->
        haptic.performHapticFeedback(HapticFeedbackType.LongPress)
        downloadTarget = cl to book
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PoraColors.Cream),
    ) {
        // ---- header ----
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Brush.verticalGradient(listOf(Color(0xFFFFFFFF), PoraColors.Cream)))
                .statusBarsPadding()
                .padding(start = 18.dp, end = 6.dp, top = 12.dp, bottom = 8.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Image(
                    painter = painterResource(R.drawable.ic_brand),
                    contentDescription = null,
                    modifier = Modifier
                        .size(46.dp)
                        .clip(SquircleShape(13.dp)),
                )
                Spacer(Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = tr("পড়াশোনা", "Porashona"),
                        style = MaterialTheme.typography.headlineMedium,
                        color = PoraColors.Ink,
                    )
                }
                IconButton(onClick = onOpenSearch) {
                    Icon(Icons.Filled.Search, contentDescription = tr("খুঁজুন", "Search"), tint = PoraColors.Ink)
                }
                IconButton(onClick = onOpenDownloads) {
                    Box {
                        Icon(Icons.Filled.DownloadDone, contentDescription = tr("নামানো অধ্যায়", "Downloaded chapters"), tint = PoraColors.Ink)
                        val count = controller.installed.size
                        if (count > 0) {
                            Text(
                                text = if (count > 99) tr("৯৯+", "99+") else toBn(count),
                                style = MaterialTheme.typography.labelSmall,
                                color = Color.White,
                                modifier = Modifier
                                    .align(Alignment.TopEnd)
                                    .clip(SquircleShape(999.dp))
                                    .background(PoraColors.AccentDeep)
                                    .padding(horizontal = 4.dp),
                            )
                        }
                    }
                }
                IconButton(onClick = onOpenSettings) {
                    Icon(Icons.Filled.Settings, contentDescription = tr("সেটিংস", "Settings"), tint = PoraColors.Ink)
                }
            }

            val active = controller.progress.size
            if (active > 0) {
                Spacer(Modifier.height(10.dp))
                Row(verticalAlignment = Alignment.CenterVertically) {
                    StatPill(tr("${toBn(active)} নামছে…", "${toBn(active)} downloading…"), PoraColors.AccentDeep, PoraColors.GoldSoft)
                }
            }
            Spacer(Modifier.height(10.dp))

            val cat = catalog
            if (cat != null) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    ClassChip(tr("সব শ্রেণি", "All classes"), selectedClass == null) { selectedClass = null }
                    cat.classes.sortedByDescending { it.n }.forEach { cl ->
                        ClassChip(classChipLabel(controller, cl), selectedClass == cl.n) {
                            selectedClass = if (selectedClass == cl.n) null else cl.n
                        }
                    }
                }
            }
        }

        // ---- shelves ----
        if (catalog == null) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    androidx.compose.material3.CircularProgressIndicator(color = PoraColors.Accent)
                    Spacer(Modifier.height(10.dp))
                    Text(
                        text = controller.loadError ?: tr("তাক সাজানো হচ্ছে…", "Arranging the shelves…"),
                        style = MaterialTheme.typography.bodyMedium,
                        color = PoraColors.Ink2,
                    )
                }
            }
        } else {
            val classes = catalog.classes.sortedByDescending { it.n }
                .filter { selectedClass == null || it.n == selectedClass }
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(top = 4.dp, bottom = 28.dp),
            ) {
                item(key = "downloaded") {
                    DownloadedShelf(
                        controller = controller,
                        items = downloadedBooks(controller, catalog, selectedClass),
                        onOpenBook = onOpenBook,
                        onLongPressBook = onLongPressBook,
                    )
                }
                classes.forEach { cl ->
                    item(key = "cl-${cl.n}") { ClassShelf(controller, cl, onOpenBook, onLongPressBook) }
                }
            }
        }
    }

    downloadTarget?.let { (cl, book) ->
        BookDownloadSheet(controller, cl, book) { downloadTarget = null }
    }
}

/**
 * Long-press on a book: download every ready chapter of it in one go. Chapters already on the
 * phone in the chosen mode are skipped by the queue, so this is safe to repeat.
 */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
private fun BookDownloadSheet(
    controller: AppController,
    cl: ClassInfo,
    book: BookInfo,
    onDismiss: () -> Unit,
) {
    var mode by remember { mutableStateOf(controller.defaultMode) }
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)
    val cat: Catalog? = controller.catalog
    val keys = cat?.keysForBooks(listOf(book.index)) ?: emptyList()
    val alreadyHave = keys.count { controller.installed[it]?.mode == mode }
    val toFetch = keys.filter { controller.installed[it]?.mode != mode }
    val sizeMb = toFetch.sumOf { k ->
        val m = cat?.metaFor(k)
        if (mode == DownloadMode.VIDEO) m?.videoMb ?: 0.4 else m?.plainMb ?: 0.4
    }

    ModalBottomSheet(onDismissRequest = onDismiss, sheetState = sheetState) {
        Column(modifier = Modifier.fillMaxWidth().padding(horizontal = 20.dp).padding(bottom = 28.dp)) {
            Text(
                text = bookTitle(controller, book),
                style = MaterialTheme.typography.titleLarge,
                color = PoraColors.Ink,
            )
            Text(
                text = classLabel(controller, cl),
                style = MaterialTheme.typography.bodySmall,
                color = PoraColors.Ink3,
            )
            Spacer(Modifier.height(14.dp))
            Text(
                text = tr("${toBn(keys.size)} টি অধ্যায়ের সবগুলো নামানো হবে", "Download all ${keys.size} chapters"),
                style = MaterialTheme.typography.bodyMedium,
                color = PoraColors.Ink,
            )
            if (alreadyHave > 0) {
                Text(
                    text = tr("${toBn(alreadyHave)} টি আগে থেকেই ফোনে আছে", "${toBn(alreadyHave)} already on the phone"),
                    style = MaterialTheme.typography.bodySmall,
                    color = PoraColors.Ink3,
                )
            }
            Spacer(Modifier.height(12.dp))
            ModeChooser(selected = mode, onSelect = { mode = it })
            Spacer(Modifier.height(10.dp))
            Text(
                text = tr("আনুমানিক আকার: ≈ ${formatMb(sizeMb)}", "Estimated size: ≈ ${formatMb(sizeMb)}"),
                style = MaterialTheme.typography.bodySmall,
                color = PoraColors.Ink2,
            )
            Spacer(Modifier.height(16.dp))
            Button(
                onClick = {
                    controller.defaultMode = mode
                    controller.enqueue(keys, mode)
                    onDismiss()
                },
                enabled = toFetch.isNotEmpty(),
                colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Ink, contentColor = Color.White),
                modifier = Modifier.fillMaxWidth(),
            ) {
                Icon(Icons.Filled.Download, null, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(6.dp))
                Text(tr("সব অধ্যায় নামাও", "Download all chapters"))
            }
        }
    }
}

@Composable
private fun ClassChip(label: String, selected: Boolean, onClick: () -> Unit) {
    val bg by animateColorAsState(if (selected) PoraColors.Ink else PoraColors.Paper, tween(200), label = "chipBg")
    val fg by animateColorAsState(if (selected) Color.White else PoraColors.Ink2, tween(200), label = "chipFg")
    Text(
        text = label,
        style = MaterialTheme.typography.labelLarge,
        color = fg,
        modifier = Modifier
            .clip(SquircleShape(999.dp))
            .background(bg)
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 8.dp),
    )
}

/** One class: a header and a horizontal row of covers, closed by a plain rule. */
@Composable
@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun ClassShelf(
    controller: AppController,
    cl: ClassInfo,
    onOpenBook: (BookInfo) -> Unit,
    onLongPressBook: (ClassInfo, BookInfo) -> Unit,
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 18.dp, end = 18.dp, top = 18.dp, bottom = 2.dp),
            verticalAlignment = Alignment.Bottom,
        ) {
            Text(classLabel(controller, cl), style = MaterialTheme.typography.titleLarge, color = PoraColors.Ink)
            if (cl.age.isNotEmpty()) {
                Spacer(Modifier.width(8.dp))
                Text(tr("বয়স ${cl.age}", "Age ${toAsciiAge(cl.age)}"), style = MaterialTheme.typography.bodySmall, color = PoraColors.Ink3)
            }
        }
        if (cl.books.isEmpty()) {
            Text(
                tr("এই শ্রেণির বই এখনো যুক্ত হয়নি", "No books have been added to this class yet"),
                style = MaterialTheme.typography.bodySmall,
                color = PoraColors.Ink3,
                modifier = Modifier.padding(horizontal = 18.dp, vertical = 8.dp),
            )
            return@Column
        }
        LazyRow(
            contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 6.dp, bottom = 4.dp),
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            itemsIndexed(cl.books, key = { _, b -> "b-${b.index}" }) { idx, book ->
                val (alpha, offset) = appear(idx)
                ShelfBook(
                    controller = controller,
                    book = book,
                    modifier = Modifier.graphicsLayer {
                        this.alpha = alpha
                        translationY = offset
                    },
                    onClick = { onOpenBook(book) },
                    onLongClick = { onLongPressBook(cl, book) },
                )
            }
        }
        // a plain neutral rule under each shelf
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 18.dp, vertical = 8.dp)
                .height(1.dp)
                .background(Color(0x1F000000)),
        )
    }
}

/** Books with at least one chapter on the phone, newest class first. */
private fun downloadedBooks(
    controller: AppController,
    catalog: com.zahidiubat.offlinepora.core.Catalog,
    onlyClass: Int?,
): List<Pair<ClassInfo, BookInfo>> {
    val out = ArrayList<Pair<ClassInfo, BookInfo>>()
    for (cl in catalog.classes.sortedByDescending { it.n }) {
        if (onlyClass != null && cl.n != onlyClass) continue
        for (book in cl.books) {
            if (book.chapters.any { it.key.isNotEmpty() && controller.installed.containsKey(it.key) }) {
                out.add(cl to book)
            }
        }
    }
    return out
}

/**
 * The first shelf: every book that has something downloaded. Each cover carries its class
 * name underneath, so a book from class 9–10 is never mistaken for one from class 1.
 */
@Composable
@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun DownloadedShelf(
    controller: AppController,
    items: List<Pair<ClassInfo, BookInfo>>,
    onOpenBook: (BookInfo) -> Unit,
    onLongPressBook: (ClassInfo, BookInfo) -> Unit,
) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Text(
            text = tr("নামানো বই", "Downloaded books"),
            style = MaterialTheme.typography.titleLarge,
            color = PoraColors.Ink,
            modifier = Modifier.padding(start = 18.dp, end = 18.dp, top = 18.dp, bottom = 2.dp),
        )
        if (items.isEmpty()) {
            Text(
                tr("অধ্যায় নামালে বইটি এখানে দেখা যাবে", "Books you download will appear here"),
                style = MaterialTheme.typography.bodySmall,
                color = PoraColors.Ink3,
                modifier = Modifier.padding(horizontal = 18.dp, vertical = 8.dp),
            )
        } else {
            LazyRow(
                contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 6.dp, bottom = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                itemsIndexed(items, key = { _, p -> "d-${p.second.index}" }) { idx, (cl, book) ->
                    val (alpha, offset) = appear(idx)
                    Column(
                        modifier = Modifier
                            .width(104.dp)
                            .graphicsLayer {
                                this.alpha = alpha
                                translationY = offset
                            }
                            .clip(SquircleShape(16.dp))
                            .combinedClickable(onClick = { onOpenBook(book) }, onLongClick = { onLongPressBook(cl, book) }),
                        horizontalAlignment = Alignment.CenterHorizontally,
                    ) {
                        BookCover(controller, book, width = 104.dp)
                        Spacer(Modifier.height(6.dp))
                        Text(
                            text = classLabel(controller, cl),
                            style = MaterialTheme.typography.labelSmall,
                            color = PoraColors.AccentDeep,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis,
                        )
                        Text(
                            text = bookTitle(controller, book),
                            style = MaterialTheme.typography.labelMedium,
                            color = PoraColors.Ink,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis,
                        )
                    }
                }
            }
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 18.dp, vertical = 8.dp)
                .height(1.dp)
                .background(Color(0x1F000000)),
        )
    }
}

@Composable
@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun ShelfBook(
    controller: AppController,
    book: BookInfo,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
    onLongClick: () -> Unit,
) {
    val ready = remember(book) { book.chapters.count { it.ready } }
    val downloaded = book.chapters.count { it.ready && controller.installed.containsKey(it.key) }
    Column(
        modifier = modifier
            .width(104.dp)
            .clip(SquircleShape(16.dp))
            .combinedClickable(onClick = onClick, onLongClick = onLongClick)
            .padding(bottom = 2.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box {
            BookCover(controller, book, width = 104.dp)
            if (downloaded > 0 && downloaded >= ready) {
                Box(
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(5.dp)
                        .size(22.dp)
                        .clip(SquircleShape(999.dp))
                        .background(PoraColors.Leaf),
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(
                        Icons.Filled.DownloadDone,
                        contentDescription = tr("নামানো আছে", "Downloaded"),
                        tint = Color.White,
                        modifier = Modifier.size(13.dp),
                    )
                }
            }
        }
        Spacer(Modifier.height(6.dp))
        Text(
            text = bookTitle(controller, book),
            style = MaterialTheme.typography.labelMedium,
            color = PoraColors.Ink,
            maxLines = 2,
            overflow = TextOverflow.Ellipsis,
        )
        Text(
            text = if (downloaded > 0) {
                tr("${toBn(downloaded)}/${toBn(ready)} নামানো", "${toBn(downloaded)}/${toBn(ready)} downloaded")
            } else {
                tr("${toBn(ready)} অধ্যায়", "${toBn(ready)} chapters")
            },
            style = MaterialTheme.typography.labelSmall,
            color = if (downloaded > 0) PoraColors.Leaf else PoraColors.Ink3,
        )
    }
}

/** "৬–৭" → "6–7" for the English UI. */
private fun toAsciiAge(age: String): String =
    com.zahidiubat.offlinepora.core.toAsciiDigits(age)
