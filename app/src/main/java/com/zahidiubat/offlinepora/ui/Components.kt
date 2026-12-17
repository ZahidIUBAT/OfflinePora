package com.zahidiubat.offlinepora.ui

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.CloudDownload
import androidx.compose.material.icons.filled.DownloadDone
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.material3.Surface
import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.R
import com.zahidiubat.offlinepora.core.BookInfo
import com.zahidiubat.offlinepora.core.tr
import com.zahidiubat.offlinepora.data.DownloadMode
import kotlinx.coroutines.delay

/** Staggered entrance animation helper: items slide/fade in one after another. */
@Composable
fun appear(index: Int): Pair<Float, Float> {
    var shown by remember { mutableStateOf(false) }
    LaunchedEffect(Unit) {
        delay((index.coerceAtMost(14)) * 28L)
        shown = true
    }
    val alpha by animateFloatAsState(if (shown) 1f else 0f, tween(360), label = "alpha")
    val offset by animateFloatAsState(if (shown) 0f else 26f, tween(420), label = "offset")
    return alpha to offset
}

/** Greyscale filter: the app is monochrome, so artwork is shown without colour. */
val GreyScale: androidx.compose.ui.graphics.ColorFilter =
    androidx.compose.ui.graphics.ColorFilter.colorMatrix(
        androidx.compose.ui.graphics.ColorMatrix().apply { setToSaturation(0f) },
    )

/** The book cover card used on the shelf grid and the book header. */
@Composable
fun BookCover(
    controller: AppController,
    book: BookInfo,
    width: Dp,
    modifier: Modifier = Modifier,
    onClick: (() -> Unit)? = null,
) {
    var bitmap by remember(book.cover) { mutableStateOf<ImageBitmap?>(null) }
    LaunchedEffect(book.cover) {
        if (book.cover.isNotEmpty()) bitmap = controller.loadCover(book.cover)
    }
    val tint = parseColor(book.color)
    val shape = SquircleShape(14.dp)
    val base = modifier
        .width(width)
        .shadow(6.dp, shape, ambientColor = Color(0x33000000), spotColor = Color(0x44000000))
        .clip(shape)
        .background(Brush.verticalGradient(listOf(tint.copy(alpha = 0.92f), tint.copy(alpha = 0.72f))))
        .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier)

    Box(modifier = base.aspectRatio(0.76f)) {
        val bmp = bitmap
        if (bmp != null) {
            Image(
                bitmap = bmp,
                contentDescription = book.title,
                contentScale = ContentScale.Crop,
                colorFilter = GreyScale,
                modifier = Modifier.matchParentSize(),
            )
        } else {
            // No artwork (4 class-11 books): an icon tile in the book's colour.
            Box(modifier = Modifier.matchParentSize(), contentAlignment = Alignment.Center) {
                Image(
                    painter = androidx.compose.ui.res.painterResource(bookIconRes(book.icon)),
                    contentDescription = null,
                    colorFilter = GreyScale,
                    modifier = Modifier.size(width * 0.5f),
                )
            }
        }
        // spine shading
        Box(
            modifier = Modifier
                .matchParentSize()
                .background(
                    Brush.horizontalGradient(
                        0f to Color(0x55000000),
                        0.045f to Color(0x00000000),
                        0.92f to Color(0x00000000),
                        1f to Color(0x33FFFFFF),
                    )
                )
        )
        // bottom title strip
        Box(
            modifier = Modifier
                .align(Alignment.BottomCenter)
                .fillMaxWidth()
                .background(Brush.verticalGradient(listOf(Color(0x00000000), Color(0xCC111111))))
                .padding(horizontal = 8.dp, vertical = 6.dp),
        ) {
            Text(
                text = book.title,
                style = MaterialTheme.typography.labelSmall,
                color = Color.White,
                maxLines = 2,
                overflow = TextOverflow.Ellipsis,
            )
        }
    }
}

/** A downloaded-tick chip or a download button for a chapter row. */
@Composable
fun ChapterStateBadge(
    controller: AppController,
    key: String,
    onClick: () -> Unit,
) {
    val installed = controller.installed[key]
    val progress = controller.progress[key]
    val error = controller.errors[key]
    when {
        progress != null -> {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                Box(modifier = Modifier.size(34.dp), contentAlignment = Alignment.Center) {
                    LinearProgressIndicator(
                        progress = { progress.fraction },
                        modifier = Modifier
                            .width(34.dp)
                            .height(34.dp),
                        color = PoraColors.Accent,
                        trackColor = PoraColors.PaperDeep,
                    )
                    Text(
                        text = toBn((progress.fraction * 100).toInt()),
                        style = MaterialTheme.typography.labelSmall,
                        color = PoraColors.Ink,
                    )
                }
            }
        }
        installed != null -> {
            Row(
                modifier = Modifier
                    .clip(SquircleShape(999.dp))
                    .background(PoraColors.LeafSoft)
                    .clickable(onClick = onClick)
                    .padding(horizontal = 10.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(Icons.Filled.DownloadDone, null, tint = PoraColors.Leaf, modifier = Modifier.size(15.dp))
                Spacer(Modifier.width(4.dp))
                Text(
                    text = modeLabel(installed.mode),
                    style = MaterialTheme.typography.labelSmall,
                    color = PoraColors.Leaf,
                )
            }
        }
        else -> {
            Row(
                modifier = Modifier
                    .clip(SquircleShape(999.dp))
                    .background(if (error != null) PoraColors.RedSoft else PoraColors.PaperDeep)
                    .clickable(onClick = onClick)
                    .padding(horizontal = 10.dp, vertical = 6.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(
                    Icons.Filled.CloudDownload, null,
                    tint = if (error != null) PoraColors.Red else PoraColors.Ink2,
                    modifier = Modifier.size(15.dp),
                )
                Spacer(Modifier.width(4.dp))
                Text(
                    text = if (error != null) tr("আবার চেষ্টা", "Retry") else tr("নামাও", "Download"),
                    style = MaterialTheme.typography.labelSmall,
                    color = if (error != null) PoraColors.Red else PoraColors.Ink2,
                )
            }
        }
    }
}

/** Section heading with an optional trailing action label. */
@Composable
fun SectionTitle(text: String, modifier: Modifier = Modifier, action: String? = null, onAction: (() -> Unit)? = null) {
    Row(
        modifier = modifier.fillMaxWidth(),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.titleLarge,
            color = PoraColors.Ink,
            modifier = Modifier.weight(1f),
        )
        if (action != null && onAction != null) {
            Text(
                text = action,
                style = MaterialTheme.typography.labelLarge,
                color = PoraColors.AccentDeep,
                modifier = Modifier
                    .clip(SquircleShape(999.dp))
                    .clickable(onClick = onAction)
                    .padding(horizontal = 8.dp, vertical = 4.dp),
            )
        }
    }
}

/** Pill-shaped stat chip used in headers ("১৯৫ বই", "১,৩৯০ অধ্যায়"). */
@Composable
fun StatPill(text: String, tint: Color = PoraColors.Ink2, bg: Color = PoraColors.PaperDeep) {
    Text(
        text = text,
        style = MaterialTheme.typography.labelMedium,
        color = tint,
        modifier = Modifier
            .clip(SquircleShape(999.dp))
            .background(bg)
            .padding(horizontal = 10.dp, vertical = 5.dp),
    )
}

/** Mode chooser: two options — "অ্যানিমেটেড" (animated lessons) / "শুধু টেক্সট" (text only). */
@Composable
fun ModeChooser(
    selected: DownloadMode,
    onSelect: (DownloadMode) -> Unit,
    modifier: Modifier = Modifier,
) {
    Row(
        modifier = modifier
            .fillMaxWidth()
            .clip(SquircleShape(16.dp))
            .background(PoraColors.PaperDeep)
            .padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        ModeChip(
            title = modeTitle(DownloadMode.VIDEO),
            subtitle = modeSubtitle(DownloadMode.VIDEO),
            icon = R.drawable.ic_bk_math,
            active = selected == DownloadMode.VIDEO,
            onClick = { onSelect(DownloadMode.VIDEO) },
            modifier = Modifier.weight(1f),
        )
        ModeChip(
            title = modeTitle(DownloadMode.PLAIN),
            subtitle = modeSubtitle(DownloadMode.PLAIN),
            icon = R.drawable.ic_bk_chart,
            active = selected == DownloadMode.PLAIN,
            onClick = { onSelect(DownloadMode.PLAIN) },
            modifier = Modifier.weight(1f),
        )
    }
}

@Composable
private fun ModeChip(
    title: String,
    subtitle: String,
    icon: Int,
    active: Boolean,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
) {
    val bg = if (active) PoraColors.Paper else Color.Transparent
    val elevation = if (active) 6.dp else 0.dp
    Column(
        modifier = modifier
            .shadow(elevation, SquircleShape(13.dp))
            .clip(SquircleShape(13.dp))
            .background(bg)
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 10.dp)
            .animateContentSize(),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            if (active) {
                Icon(Icons.Filled.CheckCircle, null, tint = PoraColors.Leaf, modifier = Modifier.size(15.dp))
                Spacer(Modifier.width(5.dp))
            }
            Text(
                text = title,
                style = MaterialTheme.typography.labelLarge,
                color = if (active) PoraColors.Ink else PoraColors.Ink2,
            )
        }
        Spacer(Modifier.height(2.dp))
        Text(
            text = subtitle,
            style = MaterialTheme.typography.bodySmall,
            color = PoraColors.Ink3,
            maxLines = 2,
        )
    }
}

/** Simple empty-state block. */
@Composable
fun EmptyState(title: String, subtitle: String, modifier: Modifier = Modifier) {
    Column(
        modifier = modifier
            .fillMaxWidth()
            .padding(horizontal = 32.dp, vertical = 48.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Image(
            painter = androidx.compose.ui.res.painterResource(com.zahidiubat.offlinepora.R.drawable.ic_brand),
            contentDescription = null,
            modifier = Modifier.size(84.dp),
        )
        Spacer(Modifier.height(14.dp))
        Text(title, style = MaterialTheme.typography.titleMedium, color = PoraColors.Ink, textAlign = TextAlign.Center)
        Spacer(Modifier.height(6.dp))
        Text(subtitle, style = MaterialTheme.typography.bodyMedium, color = PoraColors.Ink2, textAlign = TextAlign.Center)
    }
}

/** Thin rounded card container. */
@Composable
fun PoraCard(modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    Surface(
        modifier = modifier,
        shape = SquircleShape(18.dp),
        color = PoraColors.Paper,
        shadowElevation = 1.dp,
        tonalElevation = 0.dp,
        border = androidx.compose.foundation.BorderStroke(1.dp, PoraColors.Edge),
    ) { content() }
}
