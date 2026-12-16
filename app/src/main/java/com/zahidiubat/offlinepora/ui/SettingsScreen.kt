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
import androidx.compose.material.icons.filled.NewReleases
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.BuildConfig
import com.zahidiubat.offlinepora.data.DownloadMode
import com.zahidiubat.offlinepora.data.UpdateState
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/** Settings: default download mode, self-update, storage, about. */
@Composable
fun SettingsScreen(controller: AppController, onBack: () -> Unit) {
    var confirmWipe by remember { mutableStateOf(false) }
    var mode by remember { mutableStateOf(controller.defaultMode) }
    var autoCheck by remember { mutableStateOf(controller.autoUpdate) }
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
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "ফিরে যাও", tint = PoraColors.Ink)
                }
                Text("সেটিংস", style = MaterialTheme.typography.titleLarge, color = PoraColors.Ink)
            }
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(horizontal = 14.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            // ---- download mode ----
            item {
                PoraCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp)) {
                        Text("নামানোর ধরন", style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                        Spacer(Modifier.height(4.dp))
                        Text(
                            "নতুন অধ্যায় নামানোর সময় এটাই আগে বাছা থাকবে। পরে প্রতিবার আলাদাভাবেও বদলাতে পারবে।",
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
                            Text("অ্যাপের আপডেট", style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                        }
                        Spacer(Modifier.height(4.dp))
                        Text(
                            "চালু আছে: সংস্করণ ${BuildConfig.VERSION_NAME} (${toBn(BuildConfig.VERSION_CODE)})",
                            style = MaterialTheme.typography.bodySmall,
                            color = PoraColors.Ink2,
                        )
                        Spacer(Modifier.height(10.dp))
                        UpdatePanel(controller)
                        Spacer(Modifier.height(10.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f)) {
                                Text("চালু করলেই আপডেট দেখো", style = MaterialTheme.typography.bodyMedium, color = PoraColors.Ink)
                                Text("নতুন সংস্করণ থাকলে জানাবে", style = MaterialTheme.typography.bodySmall, color = PoraColors.Ink3)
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

            // ---- storage ----
            item {
                PoraCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Download, null, tint = PoraColors.Sky, modifier = Modifier.size(22.dp))
                            Spacer(Modifier.width(8.dp))
                            Text("সংরক্ষণ", style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                        }
                        Spacer(Modifier.height(6.dp))
                        Text(
                            "${toBn(installed.size)}টি অধ্যায় নামানো আছে · ${formatBytes(totalBytes)}",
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
                            Text("সব নামানো অধ্যায় মুছো")
                        }
                    }
                }
            }

            // ---- about ----
            item {
                PoraCard(Modifier.fillMaxWidth()) {
                    Column(Modifier.padding(14.dp)) {
                        Text("সম্পর্কে", style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink)
                        Spacer(Modifier.height(6.dp))
                        Text(
                            "পড়াশোনা অফলাইন — porashona.bd-এর পাঠ্যবই ও পাঠগুলো ইন্টারনেট ছাড়াই পড়ার অ্যাপ। " +
                                "বইয়ের প্রচ্ছদ, পাঠ, অ্যানিমেশন ও কুইজ পড়াশোনা সাইটের নিজস্ব; এই অ্যাপ শুধু সেগুলো নামিয়ে এনে " +
                                "ফোনেই দেখায়। এটি NCTB-র সরকারি অ্যাপ নয়।",
                            style = MaterialTheme.typography.bodySmall,
                            color = PoraColors.Ink2,
                        )
                        Spacer(Modifier.height(8.dp))
                        Text(
                            "সূত্র: porashona.bd · আপডেট আসে GitHub Releases থেকে",
                            style = MaterialTheme.typography.labelSmall,
                            color = PoraColors.Ink3,
                        )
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
                    Text("আপডেট দেখো")
                }
                if (controller.lastUpdateCheckAt > 0) {
                    Spacer(Modifier.height(6.dp))
                    Text(
                        "শেষ দেখা: ${timeAgo(controller.lastUpdateCheckAt)}",
                        style = MaterialTheme.typography.labelSmall,
                        color = PoraColors.Ink3,
                    )
                }
            }
            is UpdateState.Checking -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    androidx.compose.material3.CircularProgressIndicator(modifier = Modifier.size(18.dp), strokeWidth = 2.dp, color = PoraColors.Accent)
                    Spacer(Modifier.width(8.dp))
                    Text("আপডেট খোঁজা হচ্ছে…", style = MaterialTheme.typography.bodyMedium, color = PoraColors.Ink2)
                }
            }
            is UpdateState.UpToDate -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.CheckCircle, null, tint = PoraColors.Leaf, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("তুমি সবচেয়ে নতুন সংস্করণে আছো", style = MaterialTheme.typography.bodyMedium, color = PoraColors.Leaf)
                }
                Spacer(Modifier.height(6.dp))
                TextButton(onClick = { controller.checkUpdate() }) { Text("আবার দেখো") }
            }
            is UpdateState.Available -> {
                val rel = state.release
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.NewReleases, null, tint = PoraColors.AccentDeep, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("নতুন সংস্করণ ${rel.version} এসেছে!", style = MaterialTheme.typography.titleSmall, color = PoraColors.Ink)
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
                        Text("নামাও" + if (rel.size > 0) " (${formatBytes(rel.size)})" else "")
                    }
                    TextButton(onClick = { controller.dismissUpdate() }) { Text("পরে") }
                }
            }
            is UpdateState.Downloading -> {
                Text(
                    "আপডেট নামছে… ${toBn((state.fraction * 100).toInt())}%",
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
                    Text("সংস্করণ ${state.release.version} নামানো হয়েছে", style = MaterialTheme.typography.titleSmall, color = PoraColors.Ink)
                }
                Spacer(Modifier.height(10.dp))
                Button(
                    onClick = { controller.installUpdate() },
                    colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Leaf, contentColor = Color.White),
                ) {
                    Icon(Icons.Filled.SystemUpdate, null, modifier = Modifier.size(17.dp))
                    Spacer(Modifier.width(5.dp))
                    Text("এখনই ইনস্টল করো")
                }
            }
            is UpdateState.InstallBlocked -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Warning, null, tint = PoraColors.Gold, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("ইনস্টলের অনুমতি দরকার", style = MaterialTheme.typography.titleSmall, color = PoraColors.Ink)
                }
                Spacer(Modifier.height(4.dp))
                Text(
                    "ফোনের সেটিংসে এই অ্যাপকে \"অজানা অ্যাপ ইনস্টল\" করার অনুমতি দাও, তারপর ফিরে এসে ইনস্টল চাপো।",
                    style = MaterialTheme.typography.bodySmall,
                    color = PoraColors.Ink2,
                )
                Spacer(Modifier.height(10.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Button(
                        onClick = { controller.openInstallPermissionSettings() },
                        colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Ink, contentColor = Color.White),
                    ) { Text("সেটিংস খোলো") }
                    Button(
                        onClick = { controller.installUpdate() },
                        colors = ButtonDefaults.buttonColors(containerColor = PoraColors.Leaf, contentColor = Color.White),
                    ) { Text("ইনস্টল করো") }
                }
            }
            is UpdateState.Failed -> {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Warning, null, tint = PoraColors.Red, modifier = Modifier.size(20.dp))
                    Spacer(Modifier.width(8.dp))
                    Text(state.message, style = MaterialTheme.typography.bodyMedium, color = PoraColors.Red)
                }
                Spacer(Modifier.height(8.dp))
                TextButton(onClick = { controller.checkUpdate() }) { Text("আবার চেষ্টা করো") }
            }
        }
    }
}

private fun timeAgo(at: Long): String {
    val diff = System.currentTimeMillis() - at
    val min = diff / 60000
    return when {
        min < 1 -> "এখনই"
        min < 60 -> "${toBn(min)} মিনিট আগে"
        min < 1440 -> "${toBn(min / 60)} ঘণ্টা আগে"
        else -> SimpleDateFormat("d MMM", Locale("bn", "BD")).format(Date(at))
    }
}
