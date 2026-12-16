package com.zahidiubat.offlinepora.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.DeleteOutline
import androidx.compose.material.icons.filled.Download
import androidx.compose.material.icons.filled.Language
import androidx.compose.material.icons.filled.NewReleases
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.SystemUpdate
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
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
import com.zahidiubat.offlinepora.BuildConfig
import com.zahidiubat.offlinepora.SiteCheckState
import com.zahidiubat.offlinepora.core.ContentDiff
import com.zahidiubat.offlinepora.core.digits
import com.zahidiubat.offlinepora.core.tr
import com.zahidiubat.offlinepora.data.UpdateState
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Settings: language, download mode, self-update, site content check, storage. */
@Composable
fun SettingsScreen(controller: AppController, onBack: () -> Unit) {
    var confirmWipe by remember { mutableStateOf(false) }
    var mode by remember { mutableStateOf(controller.defaultMode) }
    var autoCheck by remember { mutableStateOf(controller.autoUpdate) }
    var english by remember { mutableStateOf(controller.uiEnglish) }
    val installed = controller.installed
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
                Text(tr("সেটিংস", "Settings"), style = MaterialTheme.typography.titleLarge, color = PoraColors.Ink)
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // ---- language ----
            item {
                PoraCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Language, null, tint = PoraColors.Sky, modifier = Modifier.size(22.dp))
                            Spacer(Modifier.width(8.dp))
                            Text(tr("অ্যাপের ভাষা", "App language"), style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(
                            tr(
                                "অ্যাপের মেনু, বোতাম আর লেখা কোন ভাষায় দেখাবে। পাঠের ভেতরের লেখা সাইটের নিজের ভাষাতেই থাকবে।",
                                "Which language the app's menus, buttons and labels use. Lesson content itself stays in the site's own language.",
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            color = PoraColors.Ink2,
                        )
                        Spacer(Modifier.height(10.dp))
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(PoraColors.PaperDeep)
                                .padding(4.dp),
                            horizontalArrangement = Arrangement.spacedBy(4.dp),
                        ) {
                            LanguageChip(
                                label = "বাংলা",
                                sub = "Bangla",
                                active = !english,
                                onClick = {
                                    english = false
                                    controller.uiEnglish = false
                                },
                                modifier = Modifier.weight(1f),
                            )
                            LanguageChip(
                                label = "English",
                                sub = "ইংরেজি",
                                active = english,
                                onClick = {
                                    english = true
                                    controller.uiEnglish = true
                                },
                                modifier = Modifier.weight(1f),
                            )
                        }
                    }
                }
            }

            // ---- download mode ----
            item {
                PoraCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp)) {
                        Text(tr("নামানোর ধরন", "Download type"), style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                        Spacer(Modifier.height(4.dp))
                        Text(
                            tr(
                                "নতুন অধ্যায় নামানোর সময় এটাই আগে বাছা থাকবে। পরে প্রতিবার আলাদাভাবেও বদলাতে পারবে।",
                                "New chapters download this way by default. You can still change it for any download.",
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            color = PoraColors.Ink2,
                        )
                        Spacer(Modifier.height(10.dp))
                        ModeChooser(selected = mode, onSelect = {
                            mode = it
                            controller.defaultMode = it
                        })
                    }
                }
            }

            // ---- updater ----
            item {
                PoraCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.SystemUpdate, null, tint = PoraColors.AccentDeep, modifier = Modifier.size(22.dp))
                            Spacer(Modifier.width(8.dp))
                            Text(tr("অ্যাপের আপডেট", "App updates"), style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(
                            tr(
                                "চালু আছে: সংস্করণ ${BuildConfig.VERSION_NAME} (${digits(BuildConfig.VERSION_CODE)})",
                                "Installed: version ${BuildConfig.VERSION_NAME} (${digits(BuildConfig.VERSION_CODE)})",
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            color = PoraColors.Ink2,
                        )
                        Spacer(Modifier.height(10.dp))
                        UpdatePanel(controller)
                        Spacer(Modifier.height(10.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text(tr("চালু করলেই আপডেট দেখো", "Check for updates on launch"), style = MaterialTheme.typography.bodyMedium, color = PoraColors.Ink)
                                Text(tr("নতুন সংস্করণ থাকলে জানাবে", "Tells you when a new version is out"), style = MaterialTheme.typography.bodySmall, color = PoraColors.Ink3)
                            }
                            Switch(
                                checked = autoCheck,
                                onCheckedChange = {
                                    autoCheck = it
                                    controller.autoUpdate = it
                                },
                                colors = SwitchDefaults.colors(checkedTrackColor = PoraColors.Leaf),
                            )
                        }
                    }
                }
            }

            // ---- site content check ----
            item {
                PoraCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Refresh, null, tint = PoraColors.Leaf, modifier = Modifier.size(22.dp))
                            Spacer(Modifier.width(8.dp))
                            Text(tr("সাইটের নতুন পাঠ", "New lessons on the site"), style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(
                            tr(
                                "porashona.bd-এ নতুন অধ্যায় বা বদলানো অংশ এসেছে কি না দেখে নাও। নতুন কিছু পেলে সূচিতে সাথে সাথেই যুক্ত হবে।",
                                "Check whether porashona.bd has new chapters or changed parts. Anything new is added to the catalog right away.",
                            ),
                            style = MaterialTheme.typography.bodySmall,
                            color = PoraColors.Ink2,
                        )
                        Spacer(Modifier.height(10.dp))
                        SiteCheckPanel(controller)
                    }
                }
            }

            // ---- storage ----
            item {
                PoraCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Download, null, tint = PoraColors.Sky, modifier = Modifier.size(22.dp))
                            Spacer(Modifier.width(8.dp))
                            Text(tr("সংরক্ষণ", "Storage"), style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                        }
                        Spacer(Modifier.height(6.dp))
                        Text(
                            tr(
                                "${toBn(installed.size)}টি অধ্যায় নামানো আছে · ${formatBytes(totalBytes)}",
                                "${toBn(installed.size)} chapters downloaded · ${formatBytes(totalBytes)}",
                            ),
                            style = MaterialTheme.typography.bodyMedium,
                            color = PoraColors.Ink2,
                        )
                        Spacer(Modifier.height(10.dp))
                        Button(
                            onClick = { confirmWipe = true },
                            enabled = installed.isNotEmpty(),
                            colors = ButtonDefaults.buttonColors(containerColor = PoraColors.RedSoft, contentColor = PoraColors.Red),
                        ) {
                            Icon(Icons.Filled.DeleteOutline, null, modifier = Modifier.size(17.dp))
                            Spacer(Modifier.width(5.dp))
                            Text(tr("সব নামানো অধ্যায় মুছো", "Delete all downloaded chapters"))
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

@Composable
private fun LanguageChip(
    label: String,
    sub: String,
    active: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val bg = if (active) PoraColors.Paper else Color.Transparent
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(13.dp))
            .background(bg)
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 10.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (active) {
                Icon(Icons.Filled.CheckCircle, null, tint = PoraColors.Leaf, modifier = Modifier.size(15.dp))
                Spacer(Modifier.width(5.dp))
            }
            Text(
                text = label,
                style = MaterialTheme.typography.labelLarge,
                color = if (active) PoraColors.Ink else PoraColors.Ink2,
            )
        }
        Spacer(Modifier.height(2.dp))
        Text(text = sub, style = MaterialTheme.typography.bodySmall, color = PoraColors.Ink3, maxLines = 1)
    }
}

@Composable
private fun UpdatePanel(controller: AppController) {
    val state = controller.updateState
    Column(modifier = Modifier.fillMaxWidth()) {
        when (state) {
            is UpdateState.Idle -> {
                Button(
                    onClick = { controller.checkUpdate() },
                    colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Ink, contentColor = Color.White),
                ) {
                    Icon(Icons.Filled.NewReleases, null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(5.dp))
                    Text(tr("আপডেট দেখো", "Check for updates"))
                }
                if (controller.lastUpdateCheckAt > 0) {
                    Spacer(Modifier.height(6.dp))
                    Text(
                        tr("শেষ দেখা: ${timeAgo(controller.lastUpdateCheckAt)}", "Last checked: ${timeAgo(controller.lastUpdateCheckAt)}"),
                        style = MaterialTheme.typography.labelSmall,
                        color = PoraColors.Ink3,
                    )
                }
            }
            is UpdateState.Checking -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    androidx.compose.material3.CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp, color = PoraColors.Accent)
                    Spacer(Modifier.width(8.dp))
                    Text(tr("আপডেট খোঁজা হচ্ছে…", "Checking for updates…"), style = MaterialTheme.typography.bodyMedium, color = PoraColors.Ink2)
                }
            }
            is UpdateState.UpToDate -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.CheckCircle, null, tint = PoraColors.Leaf, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(tr("তুমি সবচেয়ে নতুন সংস্করণে আছো", "You have the newest version"), style = MaterialTheme.typography.bodyMedium, color = PoraColors.Leaf)
                }
                Spacer(Modifier.height(6.dp))
                TextButton(onClick = { controller.checkUpdate() }) { Text(tr("আবার দেখো", "Check again")) }
            }
            is UpdateState.Available -> {
                val rel = state.release
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.NewReleases, null, tint = PoraColors.AccentDeep, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        tr("নতুন সংস্করণ ${rel.version} এসেছে!", "New version ${rel.version} is available!"),
                        style = MaterialTheme.typography.titleSmall,
                        color = PoraColors.Ink,
                    )
                }
                if (rel.notes.isNotBlank()) {
                    Spacer(Modifier.height(6.dp))
                    Text(
                        rel.notes.take(600),
                        style = MaterialTheme.typography.bodySmall,
                        color = PoraColors.Ink2,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(10.dp))
                            .background(PoraColors.PaperDeep)
                            .padding(10.dp),
                    )
                }
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { controller.downloadUpdate() },
                        colors = ButtonDefaults.buttonColors(containerColor = PoraColors.AccentDeep, contentColor = Color.White),
                    ) {
                        Icon(Icons.Filled.Download, null, modifier = Modifier.size(17.dp))
                        Spacer(Modifier.width(5.dp))
                        Text(tr("নামাও", "Download") + if (rel.size > 0) " (${formatBytes(rel.size)})" else "")
                    }
                    TextButton(onClick = { controller.dismissUpdate() }) { Text(tr("পরে", "Later")) }
                }
            }
            is UpdateState.Downloading -> {
                Text(
                    tr(
                        "আপডেট নামছে… ${digits((state.fraction * 100).toInt())}%",
                        "Downloading update… ${digits((state.fraction * 100).toInt())}%",
                    ),
                    style = MaterialTheme.typography.bodyMedium,
                    color = PoraColors.Ink,
                )
                Spacer(Modifier.height(8.dp))
                LinearProgressIndicator(
                    progress = { state.fraction },
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(6.dp)
                        .clip(RoundedCornerShape(999.dp)),
                    color = PoraColors.Accent,
                    trackColor = PoraColors.PaperDeep,
                )
                Spacer(Modifier.height(4.dp))
                Text(
                    "${formatBytes(state.done)} / ${if (state.total > 0) formatBytes(state.total) else "…"}",
                    style = MaterialTheme.typography.labelSmall,
                    color = PoraColors.Ink3,
                )
            }
            is UpdateState.ReadyToInstall -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.CheckCircle, null, tint = PoraColors.Leaf, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        tr("সংস্করণ ${state.release.version} নামানো হয়েছে", "Version ${state.release.version} downloaded"),
                        style = MaterialTheme.typography.titleSmall,
                        color = PoraColors.Ink,
                    )
                }
                Spacer(Modifier.height(10.dp))
                Button(
                    onClick = { controller.installUpdate() },
                    colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Leaf, contentColor = Color.White),
                ) {
                    Icon(Icons.Filled.SystemUpdate, null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(5.dp))
                    Text(tr("এখনই ইনস্টল করো", "Install now"))
                }
            }
            is UpdateState.InstallBlocked -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Warning, null, tint = PoraColors.Gold, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(tr("ইনস্টলের অনুমতি দরকার", "Install permission needed"), style = MaterialTheme.typography.titleSmall, color = PoraColors.Ink)
                }
                Spacer(Modifier.height(4.dp))
                Text(
                    tr(
                        "ফোনের সেটিংসে এই অ্যাপকে \"অজানা অ্যাপ ইনস্টল\" করার অনুমতি দাও, তারপর ফিরে এসে ইনস্টল চাপো।",
                        "In the phone's settings, allow this app to \"install unknown apps\", then come back and tap Install.",
                    ),
                    style = MaterialTheme.typography.bodySmall,
                    color = PoraColors.Ink2,
                )
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { controller.openInstallPermissionSettings() },
                        colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Ink, contentColor = Color.White),
                    ) { Text(tr("সেটিংস খোলো", "Open settings")) }
                    Button(
                        onClick = { controller.installUpdate() },
                        colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Leaf, contentColor = Color.White),
                    ) { Text(tr("ইনস্টল করো", "Install")) }
                }
            }
            is UpdateState.Failed -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Warning, null, tint = PoraColors.Red, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(state.message, style = MaterialTheme.typography.bodyMedium, color = PoraColors.Red)
                }
                Spacer(Modifier.height(8.dp))
                TextButton(onClick = { controller.checkUpdate() }) { Text(tr("আবার চেষ্টা করো", "Try again")) }
            }
        }
    }
}

@Composable
private fun SiteCheckPanel(controller: AppController) {
    val state = controller.siteCheck
    Column(modifier = Modifier.fillMaxWidth()) {
        when (state) {
            is SiteCheckState.Checking -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    androidx.compose.material3.CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp, color = PoraColors.Accent)
                    Spacer(Modifier.width(8.dp))
                    Text(tr("সাইটে খোঁজা হচ্ছে…", "Checking the site…"), style = MaterialTheme.typography.bodyMedium, color = PoraColors.Ink2)
                }
            }
            is SiteCheckState.Idle -> {
                Button(
                    onClick = { controller.checkSiteContent() },
                    colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Ink, contentColor = Color.White),
                ) {
                    Icon(Icons.Filled.Refresh, null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(5.dp))
                    Text(tr("সাইটে নতুন কিছু আছে?", "Check the site for new content"))
                }
                if (controller.lastSiteCheckAt > 0) {
                    Spacer(Modifier.height(6.dp))
                    Text(
                        tr("শেষ দেখা: ${timeAgo(controller.lastSiteCheckAt)}", "Last checked: ${timeAgo(controller.lastSiteCheckAt)}"),
                        style = MaterialTheme.typography.labelSmall,
                        color = PoraColors.Ink3,
                    )
                }
            }
            is SiteCheckState.Failed -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Warning, null, tint = PoraColors.Red, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(state.message, style = MaterialTheme.typography.bodyMedium, color = PoraColors.Red)
                }
                Spacer(Modifier.height(8.dp))
                TextButton(onClick = { controller.checkSiteContent() }) { Text(tr("আবার চেষ্টা করো", "Try again")) }
            }
            is SiteCheckState.Result -> {
                val diff = state.diff
                if (!diff.hasChanges) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.CheckCircle, null, tint = PoraColors.Leaf, modifier = Modifier.size(20.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(
                            tr("সাইটে নতুন কিছু নেই — সব পাঠ অ্যাপে আছে", "Nothing new on the site — the app already has every lesson"),
                            style = MaterialTheme.typography.bodyMedium,
                            color = PoraColors.Leaf,
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    Text(
                        tr("শেষ দেখা: ${timeAgo(state.at)}", "Last checked: ${timeAgo(state.at)}"),
                        style = MaterialTheme.typography.labelSmall,
                        color = PoraColors.Ink3,
                    )
                    Spacer(Modifier.height(6.dp))
                    TextButton(onClick = { controller.checkSiteContent() }) { Text(tr("আবার দেখো", "Check again")) }
                } else {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.NewReleases, null, tint = PoraColors.AccentDeep, modifier = Modifier.size(20.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(
                            tr(
                                "${digits(controller.siteChangesFound)}টি নতুন পরিবর্তন পাওয়া গেছে!",
                                "${digits(controller.siteChangesFound)} new changes found!",
                            ),
                            style = MaterialTheme.typography.titleSmall,
                            color = PoraColors.Ink,
                        )
                    }
                    Spacer(Modifier.height(8.dp))
                    SiteDiffList(controller, diff)
                    Spacer(Modifier.height(10.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (diff.changedKeys.isNotEmpty()) {
                            Button(
                                onClick = { controller.enqueue(diff.changedKeys, controller.defaultMode, force = true) },
                                colors = ButtonDefaults.buttonColors(containerColor = PoraColors.AccentDeep, contentColor = Color.White),
                            ) {
                                Icon(Icons.Filled.Download, null, modifier = Modifier.size(17.dp))
                                Spacer(Modifier.width(5.dp))
                                Text(tr("নতুন অধ্যায়গুলো নামাও", "Download the new chapters"))
                            }
                        }
                        TextButton(onClick = { controller.checkSiteContent() }) { Text(tr("আবার দেখো", "Check again")) }
                    }
                    Spacer(Modifier.height(4.dp))
                    Text(
                        tr("শেষ দেখা: ${timeAgo(state.at)}", "Last checked: ${timeAgo(state.at)}"),
                        style = MaterialTheme.typography.labelSmall,
                        color = PoraColors.Ink3,
                    )
                }
            }
        }
    }
}

@Composable
private fun SiteDiffList(controller: AppController, diff: ContentDiff) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(10.dp))
            .background(PoraColors.PaperDeep)
            .padding(10.dp),
        verticalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        if (diff.newChapters.isNotEmpty()) {
            Text(
                tr("নতুন অধ্যায় (${digits(diff.newChapters.size)})", "New chapters (${digits(diff.newChapters.size)})"),
                style = MaterialTheme.typography.labelLarge,
                color = PoraColors.Ink,
            )
            diff.newChapters.take(6).forEach { ch ->
                Text(
                    "• " + changeLine(controller, ch),
                    style = MaterialTheme.typography.bodySmall,
                    color = PoraColors.Ink2,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
            if (diff.newChapters.size > 6) {
                Text(tr("…আরও ${digits(diff.newChapters.size - 6)}টি", "…and ${digits(diff.newChapters.size - 6)} more"), style = MaterialTheme.typography.bodySmall, color = PoraColors.Ink3)
            }
        }
        if (diff.newlyReady.isNotEmpty()) {
            Text(
                tr("এখন প্রস্তুত (${digits(diff.newlyReady.size)})", "Now ready (${digits(diff.newlyReady.size)})"),
                style = MaterialTheme.typography.labelLarge,
                color = PoraColors.Ink,
            )
            diff.newlyReady.take(4).forEach { ch ->
                Text(
                    "• " + changeLine(controller, ch),
                    style = MaterialTheme.typography.bodySmall,
                    color = PoraColors.Ink2,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
        if (diff.partChanges.isNotEmpty()) {
            Text(
                tr("অংশ বদলেছে (${digits(diff.partChanges.size)})", "Changed parts (${digits(diff.partChanges.size)})"),
                style = MaterialTheme.typography.labelLarge,
                color = PoraColors.Ink,
            )
            Text(
                tr(
                    "নামানো থাকলে আবার নামালে নতুন অংশগুলো পাবে।",
                    "If these are downloaded, download them again to get the new parts.",
                ),
                style = MaterialTheme.typography.bodySmall,
                color = PoraColors.Ink2,
            )
            diff.partChanges.take(4).forEach { ch ->
                Text(
                    "• " + changeLine(controller, ch),
                    style = MaterialTheme.typography.bodySmall,
                    color = PoraColors.Ink2,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
        if (diff.newBooks.isNotEmpty()) {
            Text(
                tr("নতুন বই (${digits(diff.newBooks.size)})", "New books (${digits(diff.newBooks.size)})"),
                style = MaterialTheme.typography.labelLarge,
                color = PoraColors.Ink,
            )
            Text(
                diff.newBooks.take(8).joinToString(", "),
                style = MaterialTheme.typography.bodySmall,
                color = PoraColors.Ink2,
                maxLines = 3,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

/** "Class 9 · Biology — Cell Division" using English names when the UI is English. */
private fun changeLine(controller: AppController, ch: com.zahidiubat.offlinepora.core.ChapterChange): String {
    val cat = controller.catalog
    val info = cat?.chapterByKey?.get(ch.key)
    val book = info?.let { cat.bookByIndex[it.bookIndex] }
    if (book != null) {
        val cl = cat.classes.firstOrNull { it.n == book.cls }
        val clLabel = if (cl != null) classLabel(controller, cl) else ch.classLabel
        return "$clLabel · ${bookTitle(controller, book)} — ${ch.title}"
    }
    return "${ch.classLabel} · ${ch.bookTitle} — ${ch.title}"
}

private fun timeAgo(at: Long): String {
    val diff = System.currentTimeMillis() - at
    val min = diff / 60000
    return when {
        min < 1 -> tr("এখনই", "just now")
        min < 60 -> tr("${toBn(min)} মিনিট আগে", "${toBn(min)} min ago")
        min < 1440 -> tr("${toBn(min / 60)} ঘণ্টা আগে", "${toBn(min / 60)} h ago")
        else -> SimpleDateFormat("d MMM", Locale(if (com.zahidiubat.offlinepora.core.UiLang.english) "en" else "bn", "BD")).format(Date(at))
    }
}
