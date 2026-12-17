package com.zahidiubat.offlinepora.ui

import androidx.annotation.DrawableRes
import androidx.compose.ui.graphics.Color
import com.zahidiubat.offlinepora.R
import com.zahidiubat.offlinepora.core.digits
import com.zahidiubat.offlinepora.core.toBanglaDigits
import com.zahidiubat.offlinepora.core.tr
import com.zahidiubat.offlinepora.data.DownloadMode
import java.util.Locale
import kotlin.math.roundToInt

/** Display digits in the current UI language (Bangla numerals in Bangla, ASCII in English). */
fun toBn(s: String): String = digits(s)

fun toBn(n: Int): String = digits(n)

fun toBn(n: Long): String = digits(n)

/** Human-readable size, e.g. "1.4 MB" / "480 KB". */
fun formatBytes(bytes: Long): String {
    if (bytes <= 0) return "0 KB"
    val kb = bytes / 1024.0
    if (kb < 1024) return "${toBn(Math.round(kb).toString())} KB"
    val mb = kb / 1024.0
    if (mb < 1024) return "${toBn(String.format(Locale.US, "%.1f", mb))} MB"
    val gb = mb / 1024.0
    return "${toBn(String.format(Locale.US, "%.2f", gb))} GB"
}

fun formatMb(mb: Double): String = when {
    mb < 1.0 -> "${toBn(Math.max(1, (mb * 1024).roundToInt()).toString())} KB"
    mb < 1024 -> "${toBn(String.format(Locale.US, "%.1f", mb))} MB"
    else -> "${toBn(String.format(Locale.US, "%.2f", mb / 1024))} GB"
}

/** The two download mode names: "অ্যানিমেটেড" (animated) and "শুধু টেক্সট" (text only). */
fun modeLabel(mode: DownloadMode): String =
    if (mode == DownloadMode.VIDEO) tr("অ্যানিমেটেড", "Animated") else tr("শুধু টেক্সট", "Text only")

fun modeTitle(mode: DownloadMode): String =
    if (mode == DownloadMode.VIDEO) tr("অ্যানিমেটেড", "Animated") else tr("শুধু টেক্সট", "Text only")

fun modeSubtitle(mode: DownloadMode): String =
    if (mode == DownloadMode.VIDEO) {
        tr("অ্যানিমেশন ও গল্পের অডিওসহ", "With animations and audio")
    } else {
        tr("ছোট ফাইল, দ্রুত নামে", "Smaller file, downloads faster")
    }

/** Parse "#rrggbb" into a Compose Color, falling back to the accent colour. */
fun parseColor(hex: String): Color {
    val h = hex.trim().removePrefix("#")
    val c = try {
        when (h.length) {
            6 -> Color(0xFF000000 or h.toLong(16))
            8 -> Color(h.toLong(16))
            else -> PoraColors.Accent
        }
    } catch (e: Exception) {
        PoraColors.Accent
    }
    // Monochrome app: every book tint is reduced to its grey value.
    return greyOf(c)
}

/** Perceptual luminance as a neutral grey (same alpha). */
fun greyOf(c: Color): Color {
    val l = 0.299f * c.red + 0.587f * c.green + 0.114f * c.blue
    return Color(l, l, l, c.alpha)
}

@DrawableRes
fun bookIconRes(name: String): Int = when (name) {
    "math" -> R.drawable.ic_bk_math
    "abc" -> R.drawable.ic_bk_abc
    "microscope" -> R.drawable.ic_bk_microscope
    "globe" -> R.drawable.ic_bk_globe
    "laptop" -> R.drawable.ic_bk_laptop
    "leaf" -> R.drawable.ic_bk_leaf
    "factory" -> R.drawable.ic_bk_factory
    "bolt" -> R.drawable.ic_bk_bolt
    "flask" -> R.drawable.ic_bk_flask
    "dna" -> R.drawable.ic_bk_dna
    "chart" -> R.drawable.ic_bk_chart
    "atom" -> R.drawable.ic_bk_atom
    else -> R.drawable.ic_bk_math
}

/** Bangla class ordinal label used in shelf headers, e.g. "ষষ্ঠ শ্রেণি". */
fun classShortLabel(label: String): String = label.replace("শ্রেণি", "শ্রেণি")

/** Kept for callers that need plain Bangla digits regardless of UI language. */
@Suppress("unused")
fun banglaDigits(s: String): String = toBanglaDigits(s)
