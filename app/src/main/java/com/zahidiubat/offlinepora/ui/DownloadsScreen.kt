package com.zahidiubat.offlinepora.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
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
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.core.tr

/** Downloaded chapters: what is on the device, what is downloading now. */
@Composable
fun DownloadsScreen(
    controller: AppController,
    onBack: () -> Unit,
    onOpen: (chapterKey: String, part: String) -> Unit,
) {
    val installed = controller.installed
    val progress = controller.progress
    var confirmWipe by remember { mutableStateOf(false) }
    val totalBytes = installed.values.sumOf { it.bytes }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PoraColors.Cream),
    ) {
        Surface(color = PoraColors.Paper, shadowElevation = 2.dp) {
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .statusBarsPadding()
                    .padding(start = 4.dp, end = 12.dp, top = 6.dp, bottom = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                IconButton(onClick = onBack) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = tr("ফিরে যাও", "Go back"), tint = PoraColors.Ink)
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text(tr("নামানো অধ্যায়", "Downloaded chapters"), style = MaterialTheme.typography.titleLarge, color = PoraColors.Ink)
                    Text(
                        tr("${toBn(installed.size)}টি অধ্যায় · ${formatBytes(totalBytes)}", "${toBn(installed.size)} chapters · ${formatBytes(totalBytes)}"),
                        style = MaterialTheme.typography.bodySmall,
                        color = PoraColors.Ink2,
                    )
                }
                if (installed.isNotEmpty()) {
                    IconButton(onClick = { confirmWipe = true }) {
                        Icon(Icons.Filled.DeleteOutline, contentDescription = tr("সব মুছো", "Delete all"), tint = PoraColors.Red)
                    }
                }
            }
        }

        if (installed.isEmpty() && progress.isEmpty()) {
            EmptyState(
                title = tr("এখনো কিছু নামানো হয়নি", "Nothing downloaded yet"),
                subtitle = tr(
                    "তাক থেকে কোনো বই বা অধ্যায় খুলে \"নামাও\" চাপলে সেটি এখানে জমা থাকবে এবং ইন্টারনেট ছাড়াই পড়া যাবে।",
                    "Open a book or chapter from the shelf and tap \"Download\": it will be stored here and can be read without internet.",
                ),
            )
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp),
            ) {
                if (progress.isNotEmpty()) {
                    item { SectionTitle(tr("এখন নামছে", "Downloading"), Modifier.padding(horizontal = 6.dp, vertical = 6.dp)) }
                    items(progress.keys.toList(), key = { "p-$it" }) { key ->
                        val p = progress[key] ?: return@items
                        val ch = controller.catalog?.chapterByKey?.get(key)
                        val book = ch?.let { controller.catalog?.bookByIndex?.get(it.bookIndex) }
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(PoraColors.Paper)
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                if (book != null) {
                                    BookIcon(book.icon, book.color, size = 34.dp)
                                    Spacer(Modifier.width(10.dp))
                                }
                                Column(Modifier.weight(1f)) {
                                    Text(ch?.title ?: key, style = MaterialTheme.typography.titleSmall, color = PoraColors.Ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text(
                                        tr("${toBn(p.done)}/${toBn(p.total)} ফাইল · ${formatBytes(p.bytes)}", "${toBn(p.done)}/${toBn(p.total)} files · ${formatBytes(p.bytes)}"),
                                        style = MaterialTheme.typography.bodySmall,
                                        color = PoraColors.Ink2,
                                    )
                                }
                                Text("${toBn((p.fraction * 100).toInt())}%", style = MaterialTheme.typography.labelLarge, color = PoraColors.AccentDeep)
                            }
                            Spacer(Modifier.height(8.dp))
                            LinearProgressIndicator(
                                progress = { p.fraction },
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .height(6.dp)
                                    .clip(RoundedCornerShape(999.dp)),
                                color = PoraColors.Accent,
                                trackColor = PoraColors.PaperDeep,
                            )
                        }
                    }
                    item { Spacer(Modifier.height(8.dp)) }
                }
                if (installed.isNotEmpty()) {
                    item {
                        Row(Modifier.padding(horizontal = 6.dp, vertical = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                            SectionTitle(tr("অফলাইনে আছে", "Available offline"), modifier = Modifier.weight(1f))
                            if (progress.isNotEmpty()) {
                                TextButton(onClick = { controller.cancelQueue() }) { Text(tr("লাইন বাতিল", "Cancel queue")) }
                            }
                        }
                    }
                    val sorted = installed.values.sortedByDescending { it.updatedAt }
                    items(sorted, key = { "i-${it.key}" }) { m ->
                        val ch = controller.catalog?.chapterByKey?.get(m.key)
                        val book = ch?.let { controller.catalog?.bookByIndex?.get(it.bookIndex) }
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 4.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .background(PoraColors.Paper)
                                .clickable { onOpen(m.key, "intro") }
                                .padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            if (book != null) {
                                BookIcon(book.icon, book.color, size = 38.dp)
                                Spacer(Modifier.width(10.dp))
                            }
                            Column(modifier = Modifier.weight(1f)) {
                                Text(ch?.title ?: m.key, style = MaterialTheme.typography.titleSmall, color = PoraColors.Ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                val bookName = book?.let { bookTitle(controller, it) } ?: ""
                                Text(
                                    tr(
                                        "$bookName · ${toBn(m.lessonCount)} অংশ · ${formatBytes(m.bytes)}",
                                        "$bookName · ${toBn(m.lessonCount)} parts · ${formatBytes(m.bytes)}",
                                    ),
                                    style = MaterialTheme.typography.bodySmall,
                                    color = PoraColors.Ink2,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                            Text(
                                text = modeLabel(m.mode),
                                style = MaterialTheme.typography.labelSmall,
                                color = if (m.mode == com.zahidiubat.offlinepora.data.DownloadMode.VIDEO) PoraColors.AccentDeep else PoraColors.Ink2,
                                modifier = Modifier
                                    .clip(RoundedCornerShape(999.dp))
                                    .background(if (m.mode == com.zahidiubat.offlinepora.data.DownloadMode.VIDEO) PoraColors.GoldSoft else PoraColors.PaperDeep)
                                    .padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                            Spacer(Modifier.width(6.dp))
                            IconButton(onClick = { controller.deleteChapter(m.key) }, modifier = Modifier.size(34.dp)) {
                                Icon(Icons.Filled.DeleteOutline, contentDescription = tr("মুছো", "Delete"), tint = PoraColors.Ink3, modifier = Modifier.size(19.dp))
                            }
                        }
                    }
                }
            }
        }
    }

    if (confirmWipe) {
        AlertDialog(
            onDismissRequest = { confirmWipe = false },
            title = { Text(tr("সব নামানো অধ্যায় মুছবে?", "Delete all downloaded chapters?")) },
            text = {
                Text(
                    tr(
                        "${toBn(installed.size)}টি অধ্যায় · ${formatBytes(totalBytes)} — সব মুছে যাবে।",
                        "${toBn(installed.size)} chapters · ${formatBytes(totalBytes)} — everything will be removed.",
                    )
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    controller.deleteAll()
                    confirmWipe = false
                }) { Text(tr("সব মুছো", "Delete all"), color = PoraColors.Red) }
            },
            dismissButton = { TextButton(onClick = { confirmWipe = false }) { Text(tr("থাক", "Keep")) } },
        )
    }
}
