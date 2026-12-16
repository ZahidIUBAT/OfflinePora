package com.zahidiubat.offlinepora.ui

import androidx.annotation.DrawableRes
import androidx.compose.ui.graphics.Color
import com.zahidiubat.offlinepora.R
import java.util.Locale
import kotlin.math.roundToInt

private val BN_DIGITS = charArrayOf('০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯')

/** Convert ASCII digits in [s] to Bangla numerals. */
fun toBn(s: String): String = buildString(s.length) {
    for (c in s) append(if (c in '0'..'9') BN_DIGITS[c - '0'] else c)
}

fun toBn(n: Int): String = toBn(n.toString())

fun toBn(n: Long): String = toBn(n.toString())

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

/** Parse "#rrggbb" into a Compose Color, falling back to the accent colour. */
fun parseColor(hex: String): Color {
    val h = hex.trim().removePrefix("#")
    return try {
        when (h.length) {
            6 -> Color(0xFF000000 or h.toLong(16))
            8 -> Color(h.toLong(16))
            else -> PoraColors.Accent
        }
    } catch (e: Exception) {
        PoraColors.Accent
    }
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
