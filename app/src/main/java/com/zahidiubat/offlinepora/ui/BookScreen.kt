package com.zahidiubat.offlinepora.ui

import androidx.compose.animation.AnimatedVisibility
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
import androidx.compose.foundation.layout.navigationBarsPadding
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
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material.icons.filled.PlayCircle
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.core.BookInfo
import com.zahidiubat.offlinepora.core.ChapterInfo
import com.zahidiubat.offlinepora.core.tr
import kotlinx.coroutines.launch

/** A book's page: cover header, whole-book download, and the chapter list. */
@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun BookScreen(
    controller: AppController,
    book: BookInfo,
    onBack: () -> Unit,
    onOpenChapter: (ChapterInfo, String) -> Unit,
) {
    val chapters = remember(book) { book.chapters.filter { it.ready } }
    var expanded by remember { mutableStateOf<String?>(null) }
    var sheetChapter by remember { mutableStateOf<ChapterInfo?>(null) }
    var mode by remember { mutableStateOf(controller.defaultMode) }
    var confirmDeleteAll by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true)

    val installedCount = chapters.count { controller.installed.containsKey(it.key) }
    val allInstalled = chapters.isNotEmpty() && installedCount == chapters.size

    val totalPlain = remember(book) { chapters.sumOf { controller.catalog?.metaFor(it.key)?.plainMb ?: 0.4 } }
    val totalVideo = remember(book) { chapters.sumOf { controller.catalog?.metaFor(it.key)?.videoMb ?: 0.4 } }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(PoraColors.Cream),
    ) {
        // ---- header ----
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
                    Text(bookTitle(controller, book), style = MaterialTheme.typography.titleLarge, color = PoraColors.Ink, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    Text(
                        tr("${toBn(chapters.size)} অধ্যায়", "${toBn(chapters.size)} chapters") +
                            if (installedCount > 0) tr(" · ${toBn(installedCount)} নামানো", " · ${toBn(installedCount)} downloaded") else "",
                        style = MaterialTheme.typography.bodySmall,
                        color = PoraColors.Ink2,
                    )
                }
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(bottom = 96.dp),
        ) {
            // ---- cover + whole-book actions ----
            item(key = "head") {
                Column(modifier = Modifier.padding(horizontal = 16.dp, vertical = 14.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        BookCover(controller, book, width = 96.dp)
                        Spacer(Modifier.width(14.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(bookTitle(controller, book), style = MaterialTheme.typography.headlineSmall, color = PoraColors.Ink)
                            Spacer(Modifier.height(4.dp))
                            Text(
                                text = when {
                                    allInstalled -> tr("পুরো বই অফলাইনে আছে", "The whole book is available offline")
                                    installedCount > 0 -> tr("${toBn(installedCount)}/${toBn(chapters.size)} অধ্যায় নামানো", "${toBn(installedCount)}/${toBn(chapters.size)} chapters downloaded")
                                    else -> tr("পুরো বই নামাতে পারো — অ্যানিমেটেড বা শুধু টেক্সট", "Download the whole book — animated or text only")
                                },
                                style = MaterialTheme.typography.bodyMedium,
                                color = if (allInstalled) PoraColors.Leaf else PoraColors.Ink2,
                            )
                            Spacer(Modifier.height(8.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                StatPill(tr("শুধু টেক্সট ≈ ${formatMb(totalPlain)}", "Text only ≈ ${formatMb(totalPlain)}"), PoraColors.Ink2, PoraColors.Paper)
                                StatPill(tr("অ্যানিমেটেড ≈ ${formatMb(totalVideo)}", "Animated ≈ ${formatMb(totalVideo)}"), PoraColors.AccentDeep, PoraColors.GoldSoft)
                            }
                        }
                    }
                    Spacer(Modifier.height(14.dp))
                    if (chapters.isNotEmpty()) {
                        if (allInstalled) {
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Button(
                                    onClick = { onOpenChapter(chapters.first(), "intro") },
                                    colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Ink, contentColor = Color.White),
                                    modifier = Modifier.weight(1f),
                                ) {
                                    Icon(Icons.Filled.PlayCircle, null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(6.dp))
                                    Text(tr("পড়া শুরু করো", "Start reading"))
                                }
                                Button(
                                    onClick = { confirmDeleteAll = true },
                                    colors = ButtonDefaults.buttonColors(containerColor = PoraColors.RedSoft, contentColor = PoraColors.Red),
                                ) {
                                    Icon(Icons.Filled.DeleteOutline, null, modifier = Modifier.size(18.dp))
                                    Spacer(Modifier.width(4.dp))
                                    Text(tr("মুছো", "Delete"))
                                }
                            }
                        } else {
                            Button(
                                onClick = {
                                    controller.enqueue(controller.catalog?.keysForBooks(listOf(book.index)) ?: emptyList(), mode)
                                },
                                colors = ButtonDefaults.buttonColors(containerColor = PoraColors.AccentDeep, contentColor = Color.White),
                                modifier = Modifier.fillMaxWidth(),
                            ) {
                                Icon(Icons.Filled.Download, null, modifier = Modifier.size(18.dp))
                                Spacer(Modifier.width(6.dp))
                                Text(tr("পুরো বই নামাও (${toBn(chapters.size)} অধ্যায়)", "Download the whole book (${toBn(chapters.size)} chapters)"))
                            }
                            Spacer(Modifier.height(8.dp))
                            ModeChooser(selected = mode, onSelect = { mode = it })
                        }
                    }
                }
            }

            // ---- chapters ----
            items(chapters, key = { it.key.ifEmpty { "c-${it.n}" } }) { ch ->
                val installed = controller.installed[ch.key]
                val progress = controller.progress[ch.key]
                val error = controller.errors[ch.key]
                val meta = controller.catalog?.metaFor(ch.key)
                val isOpen = expanded == ch.key
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 12.dp, vertical = 4.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(PoraColors.Paper)
                        .clickable(enabled = ch.key.isNotEmpty()) {
                            expanded = if (isOpen) null else ch.key
                        },
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 12.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        // chapter number bubble
                        Box(
                            modifier = Modifier
                                .size(38.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (installed != null) PoraColors.LeafSoft else PoraColors.PaperDeep),
                            contentAlignment = Alignment.Center,
                        ) {
                            Text(
                                toBn(ch.n),
                                style = MaterialTheme.typography.titleMedium,
                                color = if (installed != null) PoraColors.Leaf else PoraColors.Ink,
                            )
                        }
                        Spacer(Modifier.width(12.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                ch.title,
                                style = MaterialTheme.typography.titleSmall,
                                color = PoraColors.Ink,
                                maxLines = 2,
                                overflow = TextOverflow.Ellipsis,
                            )
                            if (ch.blurb.isNotEmpty()) {
                                Spacer(Modifier.height(2.dp))
                                Text(
                                    ch.blurb,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = PoraColors.Ink3,
                                    maxLines = if (isOpen) 4 else 1,
                                    overflow = TextOverflow.Ellipsis,
                                )
                            }
                            if (error != null) {
                                Spacer(Modifier.height(2.dp))
                                Text(error, style = MaterialTheme.typography.labelSmall, color = PoraColors.Red)
                            }
                        }
                        Spacer(Modifier.width(8.dp))
                        ChapterStateBadge(controller, ch.key) {
                            sheetChapter = ch
                        }
                    }
                    AnimatedVisibility(visible = isOpen) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(start = 12.dp, end = 12.dp, bottom = 12.dp),
                        ) {
                            if (meta != null) {
                                Text(
                                    tr("শুধু টেক্সট ≈ ${formatMb(meta.plainMb)} · অ্যানিমেটেড ≈ ${formatMb(meta.videoMb)}", "Text only ≈ ${formatMb(meta.plainMb)} · Animated ≈ ${formatMb(meta.videoMb)}"),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = PoraColors.Ink3,
                                )
                                Spacer(Modifier.height(8.dp))
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                if (ch.key.isNotEmpty()) {
                                    if (installed != null) {
                                        Button(
                                            onClick = { onOpenChapter(ch, "intro") },
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = PoraColors.Ink,
                                                contentColor = Color.White,
                                            ),
                                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                                            modifier = Modifier.weight(1f),
                                        ) {
                                            Icon(Icons.Filled.PlayCircle, null, modifier = Modifier.size(16.dp))
                                            Spacer(Modifier.width(5.dp))
                                            Text(tr("পড়ো", "Read"))
                                        }
                                        Button(
                                            onClick = { sheetChapter = ch },
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = PoraColors.PaperDeep,
                                                contentColor = PoraColors.Ink,
                                            ),
                                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                                            modifier = Modifier.weight(1f),
                                        ) {
                                            Icon(Icons.Filled.DownloadDone, null, modifier = Modifier.size(16.dp))
                                            Spacer(Modifier.width(5.dp))
                                            Text(tr("নামানো আছে", "Downloaded"))
                                        }
                                    } else {
                                        // Reading is offline-only: a chapter has to be downloaded before it can open.
                                        Button(
                                            onClick = { sheetChapter = ch },
                                            colors = ButtonDefaults.buttonColors(
                                                containerColor = PoraColors.AccentDeep,
                                                contentColor = Color.White,
                                            ),
                                            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 8.dp),
                                            modifier = Modifier.weight(1f),
                                        ) {
                                            Icon(Icons.Filled.Download, null, modifier = Modifier.size(16.dp))
                                            Spacer(Modifier.width(5.dp))
                                            Text(if (progress != null) tr("নামছে…", "Downloading…") else tr("নামাও", "Download"))
                                        }
                                    }
                                }
                            }
                            if (progress != null) {
                                Spacer(Modifier.height(6.dp))
                                Text(
                                    tr("নামছে… ${toBn((progress.fraction * 100).toInt())}%  ${formatBytes(progress.bytes)}", "Downloading… ${toBn((progress.fraction * 100).toInt())}%  ${formatBytes(progress.bytes)}"),
                                    style = MaterialTheme.typography.labelSmall,
                                    color = PoraColors.AccentDeep,
                                )
                            }
                        }
                    }
                }
            }
        }
    }

    // ---- download sheet for one chapter ----
    val target = sheetChapter
    if (target != null) {
        ModalBottomSheet(onDismissRequest = { sheetChapter = null }, sheetState = sheetState) {
            val installed = controller.installed[target.key]
            val meta = controller.catalog?.metaFor(target.key)
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .navigationBarsPadding()
                    .padding(horizontal = 18.dp, vertical = 4.dp),
            ) {
                Text(tr("অধ্যায় ${toBn(target.n)}", "Chapter ${toBn(target.n)}"), style = MaterialTheme.typography.labelLarge, color = PoraColors.Ink3)
                Spacer(Modifier.height(2.dp))
                Text(target.title, style = MaterialTheme.typography.titleLarge, color = PoraColors.Ink)
                Spacer(Modifier.height(14.dp))
                if (installed != null) {
                    Text(
                        tr(
                            "নামানো আছে · ${formatBytes(installed.bytes)} · ${modeLabel(installed.mode)}",
                            "Downloaded · ${formatBytes(installed.bytes)} · ${modeLabel(installed.mode)}",
                        ),
                        style = MaterialTheme.typography.bodyMedium,
                        color = PoraColors.Leaf,
                    )
                    Spacer(Modifier.height(12.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Button(
                            onClick = {
                                sheetChapter = null
                                onOpenChapter(target, "intro")
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Ink, contentColor = Color.White),
                            modifier = Modifier.weight(1f),
                        ) { Text(tr("পড়া শুরু করো", "Start reading")) }
                        Button(
                            onClick = {
                                controller.deleteChapter(target.key)
                                sheetChapter = null
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = PoraColors.RedSoft, contentColor = PoraColors.Red),
                            modifier = Modifier.weight(1f),
                        ) { Text(tr("মুছে ফেলো", "Delete")) }
                    }
                    Spacer(Modifier.height(8.dp))
                    TextButton(
                        onClick = {
                            sheetChapter = null
                            scope.launch { sheetState.hide() }
                        },
                        modifier = Modifier.fillMaxWidth(),
                    ) { Text(tr("বন্ধ করো", "Close")) }
                } else {
                    Text(tr("কীভাবে নামাবে?", "How should it download?"), style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                    Spacer(Modifier.height(8.dp))
                    ModeChooser(selected = mode, onSelect = { mode = it })
                    if (meta != null) {
                        Spacer(Modifier.height(10.dp))
                        Text(
                            tr("আকার: শুধু টেক্সট ≈ ${formatMb(meta.plainMb)} · অ্যানিমেটেড ≈ ${formatMb(meta.videoMb)}", "Size: text only ≈ ${formatMb(meta.plainMb)} · animated ≈ ${formatMb(meta.videoMb)}"),
                            style = MaterialTheme.typography.bodySmall,
                            color = PoraColors.Ink2,
                        )
                    }
                    Spacer(Modifier.height(14.dp))
                    Button(
                        onClick = {
                            controller.defaultMode = mode
                            controller.enqueue(listOf(target.key), mode)
                            sheetChapter = null
                        },
                        colors = ButtonDefaults.buttonColors(containerColor = PoraColors.AccentDeep, contentColor = Color.White),
                        modifier = Modifier.fillMaxWidth(),
                    ) {
                        Icon(Icons.Filled.Download, null, modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text(tr("নামাও", "Download"))
                    }
                    Spacer(Modifier.height(6.dp))
                    TextButton(
                        onClick = { sheetChapter = null },
                        modifier = Modifier.fillMaxWidth(),
                    ) { Text(tr("বাতিল", "Cancel")) }
                }
                Spacer(Modifier.height(10.dp))
            }
        }
    }

    if (confirmDeleteAll) {
        AlertDialog(
            onDismissRequest = { confirmDeleteAll = false },
            title = { Text(tr("পুরো বই মুছে ফেলবে?", "Delete the whole book?")) },
            text = {
                Text(
                    tr(
                        "${toBn(chapters.size)}টি অধ্যায়ের নামানো ফাইল মুছে যাবে। পরে আবার নামাতে পারবে।",
                        "The downloaded files of ${toBn(chapters.size)} chapters will be removed. You can download them again later.",
                    )
                )
            },
            confirmButton = {
                TextButton(onClick = {
                    chapters.forEach { controller.deleteChapter(it.key) }
                    confirmDeleteAll = false
                }) { Text(tr("মুছো", "Delete"), color = PoraColors.Red) }
            },
            dismissButton = {
                TextButton(onClick = { confirmDeleteAll = false }) { Text(tr("থাক", "Keep")) }
            },
        )
    }
}
