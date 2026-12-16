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
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.DownloadDone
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.data.DownloadMode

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
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "ফিরে যাও", tint = PoraColors.Ink)
                }
                Column(modifier = Modifier.weight(1f)) {
                    Text("নামানো অধ্যায়", style = MaterialTheme.typography.titleLarge, color = PoraColors.Ink)
                    Text(
                        "${toBn(installed.size)}টি অধ্যায় · ${formatBytes(totalBytes)}",
                        style = MaterialTheme.typography.bodySmall,
                        color = PoraColors.Ink2,
                    )
                }
                if (installed.isNotEmpty()) {
                    IconButton(onClick = { confirmWipe = true }) {
                        Icon(Icons.Filled.DeleteOutline, contentDescription = "সব মুছো", tint = PoraColors.Red)
                    }
                }
            }
        }

        if (installed.isEmpty() && progress.isEmpty()) {
            EmptyState(
                title = "এখনো কিছু নামানো হয়নি",
                subtitle = "তাক থেকে কোনো বই বা অধ্যায় খুলে \"নামাও\" চাপলে সেটি এখানে জমা থাকবে এবং ইন্টারনেট ছাড়াই পড়া যাবে।",
            )
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(horizontal = 12.dp, vertical = 10.dp),
            ) {
                if (progress.isNotEmpty()) {
                    item { SectionTitle("এখন নামছে", Modifier.padding(horizontal = 6.dp, vertical = 6.dp)) }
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
                                        "${toBn(p.done)}/${toBn(p.total)} ফাইল · ${formatBytes(p.bytes)}",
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
                            SectionTitle("অফলাইনে আছে", modifier = Modifier.weight(1f))
                            if (progress.isNotEmpty()) {
                                TextButton(onClick = { controller.cancelQueue() }) { Text("লাইন বাতিল") }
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
                                val bookTitle = book?.title ?: ""
                                Text(
                                    "$bookTitle · ${toBn(m.lessonCount)} অংশ · ${formatBytes(m.bytes)}",
                                    style = MaterialTheme.typography.bodySmall,
                                    color = PoraColors.Ink2,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                            Text(
                                text = if (m.mode == DownloadMode.VIDEO) "ভিডিও সহ" else "ভিডিও ছাড়া",
                                style = MaterialTheme.typography.labelSmall,
                                color = if (m.mode == DownloadMode.VIDEO) PoraColors.AccentDeep else PoraColors.Ink2,
                                modifier = Modifier
                                    .clip(RoundedCornerShape(999.dp))
                                    .background(if (m.mode == DownloadMode.VIDEO) PoraColors.GoldSoft else PoraColors.PaperDeep)
                                    .padding(horizontal = 8.dp, vertical = 4.dp),
                            )
                            Spacer(Modifier.width(6.dp))
                            IconButton(onClick = { controller.deleteChapter(m.key) }, modifier = Modifier.size(34.dp)) {
                                Icon(Icons.Filled.DeleteOutline, contentDescription = "মুছো", tint = PoraColors.Ink3, modifier = Modifier.size(19.dp))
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
            title = { Text("সব নামানো অধ্যায় মুছবে?") },
            text = { Text("${toBn(installed.size)}টি অধ্যায় · ${formatBytes(totalBytes)} — সব মুছে যাবে।") },
            confirmButton = {
                TextButton(onClick = {
                    controller.deleteAll()
                    confirmWipe = false
                }) { Text("সব মুছো", color = PoraColors.Red) }
            },
            dismissButton = { TextButton(onClick = { confirmWipe = false }) { Text("থাক") } },
        )
    }
}
