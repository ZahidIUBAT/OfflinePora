package com.zahidiubat.offlinepora.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Clear
import androidx.compose.material.icons.filled.CloudDownload
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.core.SearchHit
import com.zahidiubat.offlinepora.core.tr
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** Native search over the bundled site index (same folding and ranking as the website). */
@Composable
fun SearchScreen(
    controller: AppController,
    onBack: () -> Unit,
    onOpen: (chapterKey: String, partSlug: String) -> Unit,
) {
    var query by remember { mutableStateOf("") }
    var classFilter by remember { mutableStateOf<Int?>(null) }
    var hits by remember { mutableStateOf<List<SearchHit>>(emptyList()) }
    var searching by remember { mutableStateOf(false) }
    val focus = remember { FocusRequester() }
    val keyboard = LocalSoftwareKeyboardController.current

    LaunchedEffect(Unit) {
        try { focus.requestFocus() } catch (_: Exception) {}
    }
    LaunchedEffect(query, classFilter, controller.searchIndex) {
        val index = controller.searchIndex
        if (index == null || query.isBlank()) {
            hits = emptyList()
            return@LaunchedEffect
        }
        searching = true
        val res = withContext(Dispatchers.Default) { index.search(query, classFilter, 60) }
        hits = res
        searching = false
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PoraColors.Cream)
            .statusBarsPadding(),
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(start = 4.dp, end = 12.dp, top = 8.dp, bottom = 4.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            IconButton(onClick = onBack) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = tr("ফিরে যাও", "Go back"), tint = PoraColors.Ink)
            }
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                modifier = Modifier
                    .weight(1f)
                    .focusRequester(focus),
                placeholder = {
                    Text(
                        tr("খুঁজো: ভগ্নাংশ, সালোকসংশ্লেষণ, tense…", "Search: fractions, photosynthesis, tense…"),
                        style = MaterialTheme.typography.bodyMedium,
                    )
                },
                singleLine = true,
                shape = RoundedCornerShape(16.dp),
                leadingIcon = { Icon(Icons.Filled.Search, null, tint = PoraColors.Ink2) },
                trailingIcon = {
                    if (query.isNotEmpty()) {
                        IconButton(onClick = { query = "" }) {
                            Icon(Icons.Filled.Clear, contentDescription = tr("মুছো", "Clear"), tint = PoraColors.Ink2)
                        }
                    }
                },
                keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search),
                keyboardActions = KeyboardActions(onSearch = { keyboard?.hide() }),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = PoraColors.Accent,
                    unfocusedBorderColor = PoraColors.Edge,
                    focusedContainerColor = PoraColors.Paper,
                    unfocusedContainerColor = PoraColors.Paper,
                    cursorColor = PoraColors.AccentDeep,
                ),
                textStyle = MaterialTheme.typography.bodyLarge,
            )
        }

        // class filter chips
        val classes = controller.catalog?.classes ?: emptyList()
        if (classes.isNotEmpty()) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 14.dp, vertical = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                FilterChipPora(tr("সবাই", "All"), classFilter == null) { classFilter = null }
                listOf(1, 6, 7, 9, 11).forEach { n ->
                    val cl = classes.firstOrNull { it.n == n } ?: return@forEach
                    FilterChipPora(classChipLabel(controller, cl), classFilter == n) {
                        classFilter = if (classFilter == n) null else n
                    }
                }
            }
        }

        // results
        if (controller.searchIndex == null) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text(tr("সূচি লোড হচ্ছে…", "Loading the index…"), style = MaterialTheme.typography.bodyMedium, color = PoraColors.Ink2)
            }
        } else if (query.isBlank()) {
            EmptyState(
                title = tr("কী শিখতে চাও খুঁজে নাও", "Find what you want to learn"),
                subtitle = tr(
                    "বাংলা বা ইংরেজি — ভুল বানানেও মিলবে (ি/ী, শ/ষ/স বদলে খুঁজলেও চলে)।",
                    "Bangla or English — even misspellings match (ি/ী, শ/ষ/স variations work too).",
                ),
            )
        } else if (hits.isEmpty()) {
            if (!searching) {
                EmptyState(
                    title = tr("কিছু পাওয়া যায়নি", "Nothing found"),
                    subtitle = tr(
                        "\"$query\" দিয়ে কোনো পাঠ বা শিরোনাম মেলেনি। অন্য শব্দে চেষ্টা করো।",
                        "No lesson or title matched \"$query\". Try different words.",
                    ),
                )
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(start = 12.dp, end = 12.dp, top = 6.dp, bottom = 24.dp),
            ) {
                item {
                    Text(
                        tr("${toBn(hits.size)}টি ফলাফল", "${toBn(hits.size)} results"),
                        style = MaterialTheme.typography.labelMedium,
                        color = PoraColors.Ink3,
                        modifier = Modifier.padding(start = 6.dp, top = 4.dp, bottom = 6.dp),
                    )
                }
                items(hits.size, key = { i -> "${hits[i].record.kind}-${hits[i].chapter.index}-${hits[i].record.partIdx}-${hits[i].record.anchor}-$i" }) { i ->
                    val h = hits[i]
                    val part = h.chapter.parts.getOrNull(h.record.partIdx)?.first ?: "intro"
                    SearchResultRow(
                        controller = controller,
                        hit = h,
                        onClick = { onOpen(h.chapter.key, part) },
                        onDownload = { controller.enqueue(listOf(h.chapter.key), controller.defaultMode) },
                    )
                }
            }
        }
    }
}

@Composable
private fun FilterChipPora(label: String, selected: Boolean, onClick: () -> Unit) {
    val bg = if (selected) PoraColors.Ink else PoraColors.Paper
    val fg = if (selected) Color.White else PoraColors.Ink2
    Text(
        text = label,
        style = MaterialTheme.typography.labelMedium,
        color = fg,
        modifier = Modifier
            .clip(RoundedCornerShape(999.dp))
            .background(bg)
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 6.dp),
    )
}

@Composable
private fun SearchResultRow(
    controller: AppController,
    hit: SearchHit,
    onClick: () -> Unit,
    onDownload: () -> Unit,
) {
    val r = hit.record
    val ch = hit.chapter
    val installed = controller.installed[ch.key]
    val progress = controller.progress[ch.key]
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(vertical = 4.dp)
            .clip(RoundedCornerShape(14.dp))
            .background(PoraColors.Paper)
            .clickable(onClick = onClick)
            .padding(horizontal = 12.dp, vertical = 10.dp),
    ) {
        Row(verticalAlignment = Alignment.Top) {
            Box(
                modifier = Modifier
                    .size(30.dp)
                    .clip(RoundedCornerShape(9.dp))
                    .background(
                        when (r.kind) {
                            0 -> PoraColors.GoldSoft
                            1 -> PoraColors.SkySoft
                            else -> PoraColors.PaperDeep
                        }
                    ),
                contentAlignment = Alignment.Center,
            ) {
                Icon(
                    painter = androidx.compose.ui.res.painterResource(bookIconRes(chapterIcon(controller, ch))),
                    contentDescription = null,
                    modifier = Modifier.size(21.dp),
                )
            }
            Spacer(Modifier.width(10.dp))
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = r.text,
                    style = MaterialTheme.typography.titleSmall,
                    color = PoraColors.Ink,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                Spacer(Modifier.height(2.dp))
                val partLabel = ch.parts.getOrNull(r.partIdx)?.second ?: ch.label
                Text(
                    text = "${if (com.zahidiubat.offlinepora.core.UiLang.english) (controller.classEnglish[ch.book.cls.n] ?: ch.book.cls.label) else ch.book.cls.label} › ${if (com.zahidiubat.offlinepora.core.UiLang.english) (controller.bookEnglish[ch.book.index] ?: ch.book.title) else ch.book.title} › ${ch.title}",
                    style = MaterialTheme.typography.bodySmall,
                    color = PoraColors.Ink2,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
                if (r.kind == 1) {
                    Text(partLabel, style = MaterialTheme.typography.labelSmall, color = PoraColors.Ink3, maxLines = 1, overflow = TextOverflow.Ellipsis)
                }
            }
            Spacer(Modifier.width(8.dp))
            // Downloaded → tick. Not downloaded → a download chip that fetches the whole
            // chapter right here (tap the row to read: the reader offers the same download).
            when {
                progress != null -> {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Text(
                            text = "${toBn((progress.fraction * 100).toInt())}%",
                            style = MaterialTheme.typography.labelSmall,
                            color = PoraColors.AccentDeep,
                        )
                        Spacer(Modifier.height(4.dp))
                        androidx.compose.material3.LinearProgressIndicator(
                            progress = { progress.fraction },
                            modifier = Modifier
                                .width(42.dp)
                                .height(4.dp)
                                .clip(RoundedCornerShape(999.dp)),
                            color = PoraColors.Accent,
                            trackColor = PoraColors.PaperDeep,
                        )
                    }
                }
                installed != null -> {
                    Icon(
                        Icons.Filled.DownloadDone,
                        contentDescription = tr("নামানো আছে", "Downloaded"),
                        tint = PoraColors.Leaf,
                        modifier = Modifier.size(20.dp),
                    )
                }
                ch.key.isNotEmpty() -> {
                    Row(
                        modifier = Modifier
                            .clip(RoundedCornerShape(999.dp))
                            .background(PoraColors.PaperDeep)
                            .clickable(onClick = onDownload)
                            .padding(horizontal = 10.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(Icons.Filled.CloudDownload, null, tint = PoraColors.Ink2, modifier = Modifier.size(15.dp))
                        Spacer(Modifier.width(4.dp))
                        Text(tr("নামাও", "Download"), style = MaterialTheme.typography.labelSmall, color = PoraColors.Ink2)
                    }
                }
            }
        }
    }
}

private fun chapterIcon(controller: AppController, ch: com.zahidiubat.offlinepora.core.SearchChapter): String {
    val cat = controller.catalog ?: return "math"
    val cls = cat.classes.firstOrNull { it.n == ch.book.cls.n } ?: return "math"
    return cls.books.firstOrNull { it.slug == ch.book.slug }?.icon
        ?: cat.bookByIndex.values.firstOrNull { it.cls == ch.book.cls.n && it.title == ch.book.title }?.icon
        ?: "math"
}
