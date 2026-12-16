package com.zahidiubat.offlinepora.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.R
import com.zahidiubat.offlinepora.core.BookInfo
import com.zahidiubat.offlinepora.core.ClassInfo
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

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PoraColors.Cream),
    ) {
        // ---- header ----
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .background(Brush.verticalGradient(listOf(Color(0xFFF6E8CC), PoraColors.Cream)))
                .statusBarsPadding()
                .padding(start = 18.dp, end = 6.dp, top = 12.dp, bottom = 8.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Image(
                    painter = painterResource(R.drawable.ic_brand),
                    contentDescription = null,
                    modifier = Modifier
                        .size(46.dp)
                        .clip(RoundedCornerShape(13.dp)),
                )
                Spacer(Modifier.width(12.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = tr("পড়াশোনা", "Porashona"),
                        style = MaterialTheme.typography.headlineMedium,
                        color = PoraColors.Ink,
                    )
                    Text(
                        text = tr("অ্যানিমেশনে বাংলায় পাঠ্যবই · অফলাইনে", "Animated Bengali textbooks · offline"),
                        style = MaterialTheme.typography.bodySmall,
                        color = PoraColors.Ink2,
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
                                    .clip(RoundedCornerShape(999.dp))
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

            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalAlignment = Alignment.CenterVertically) {
                val cat = catalog
                if (cat != null) {
                    StatPill(tr("${toBn(cat.books.size)} বই", "${toBn(cat.books.size)} books"), PoraColors.Ink, PoraColors.Paper)
                    StatPill(tr("${toBn(cat.chapters.count { it.ready })} অধ্যায়", "${toBn(cat.chapters.count { it.ready })} chapters"), PoraColors.Ink, PoraColors.Paper)
                }
                val active = controller.progress.size
                if (active > 0) StatPill(tr("${toBn(active)} নামছে…", "${toBn(active)} downloading…"), PoraColors.AccentDeep, PoraColors.GoldSoft)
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
                    cat.classes.forEach { cl ->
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
            val classes = if (selectedClass == null) catalog.classes else catalog.classes.filter { it.n == selectedClass }
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(top = 4.dp, bottom = 28.dp),
            ) {
                classes.forEach { cl ->
                    item(key = "cl-${cl.n}") { ClassShelf(controller, cl, onOpenBook) }
                }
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
            .clip(RoundedCornerShape(999.dp))
            .background(bg)
            .clickable(onClick = onClick)
            .padding(horizontal = 14.dp, vertical = 8.dp),
    )
}

/** One class: a header, a horizontal row of covers, and the wooden plank they stand on. */
@Composable
private fun ClassShelf(controller: AppController, cl: ClassInfo, onOpenBook: (BookInfo) -> Unit) {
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
                )
            }
        }
        // the wooden plank
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp)
                .height(10.dp)
                .clip(RoundedCornerShape(4.dp))
                .background(Brush.verticalGradient(listOf(Color(0xFFDDBF91), Color(0xFFB98F58), Color(0xFF9A7040)))),
        )
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp)
                .height(4.dp)
                .background(Color(0x18000000)),
        )
    }
}

@Composable
private fun ShelfBook(
    controller: AppController,
    book: BookInfo,
    modifier: Modifier = Modifier,
    onClick: () -> Unit,
) {
    val ready = remember(book) { book.chapters.count { it.ready } }
    val downloaded = book.chapters.count { it.ready && controller.installed.containsKey(it.key) }
    Column(
        modifier = modifier
            .width(104.dp)
            .clip(RoundedCornerShape(16.dp))
            .clickable(onClick = onClick)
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
                        .clip(RoundedCornerShape(999.dp))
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
