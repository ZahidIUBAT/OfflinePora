package com.zahidiubat.offlinepora.core

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue

/**
 * UI language switch (Bangla by default, English optional).
 *
 * [english] is Compose snapshot state: any composable that calls [tr] or [digits] reads it while
 * composing, so flipping it recomposes the whole UI immediately.
 */
object UiLang {
    var english by mutableStateOf(false)
}

/** Return the English text when the UI language is English, otherwise the Bangla text. */
fun tr(bn: String, en: String): String = if (UiLang.english) en else bn

private val BN_DIGITS = charArrayOf('০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯')

/** Convert ASCII digits in [s] to Bangla numerals. */
fun toBanglaDigits(s: String): String = buildString(s.length) {
    for (c in s) append(if (c in '0'..'9') BN_DIGITS[c - '0'] else c)
}

/** Convert Bangla numerals in [s] to ASCII digits. */
fun toAsciiDigits(s: String): String = buildString(s.length) {
    for (c in s) append(if (c in '০'..'৯') ('0' + (c - '০')) else c)
}

/** Numbers the way the current UI language writes them: Bangla numerals for Bangla, ASCII for English. */
fun digits(s: String): String = if (UiLang.english) toAsciiDigits(s) else toBanglaDigits(s)

fun digits(n: Int): String = if (UiLang.english) n.toString() else toBanglaDigits(n.toString())

fun digits(n: Long): String = if (UiLang.english) n.toString() else toBanglaDigits(n.toString())
