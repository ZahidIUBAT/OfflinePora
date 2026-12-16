package com.zahidiubat.offlinepora.core

import java.text.Normalizer

/**
 * Bangla-aware text folding, ported from the site's own search indexer
 * (porashona.bd /shared/js/search.js).
 *
 * Strict normalisation: NFC, ZWNJ/ZWJ/ঁ/soft-hyphen dropped, Bangla digits to ASCII,
 * lower case, punctuation collapsed to single spaces.
 *
 * Loose folding (what matching uses) additionally folds spellings students mix up:
 * ী/ি, ূ/ু, শ/ষ/স, ণ/ন, য/জ, ঙ/ং, ৎ/ত.
 */
object Fold {
    private const val BN_DIGITS = "০১২৩৪৫৬৭৮৯"
    private val FOLD_MAP: Map<Char, Char> = mapOf(
        'ী' to 'ি',
        'ূ' to 'ু',
        'ষ' to 'শ',
        'স' to 'শ',
        'ণ' to 'ন',
        'য' to 'জ',
        'ঙ' to 'ং',
        'ৎ' to 'ত',
    )

    private fun isDropped(ch: Char): Boolean =
        ch == '\u200C' || ch == '\u200D' || ch == '\u0981' || ch == '\u00AD'

    private fun isMark(ch: Char): Boolean = when (Character.getType(ch)) {
        Character.NON_SPACING_MARK.toInt(),
        Character.COMBINING_SPACING_MARK.toInt(),
        Character.ENCLOSING_MARK.toInt() -> true
        else -> false
    }

    private fun isPunct(ch: Char): Boolean = !(Character.isLetter(ch) || Character.isDigit(ch) || isMark(ch))

    fun fold(text: String?): String {
        if (text.isNullOrEmpty()) return ""
        val t = Normalizer.normalize(text, Normalizer.Form.NFC)
        val sb = StringBuilder(t.length)
        var last = ' '
        for (i in 0 until t.length) {
            val raw = t[i]
            if (isDropped(raw)) continue
            var ch = raw
            val d = BN_DIGITS.indexOf(ch)
            if (d >= 0) ch = ('0' + d)
            ch = FOLD_MAP[ch] ?: ch.lowercaseChar()
            if (isPunct(ch)) {
                if (last == ' ') continue
                ch = ' '
            }
            sb.append(ch)
            last = ch
        }
        if (sb.isNotEmpty() && sb[sb.length - 1] == ' ') sb.setLength(sb.length - 1)
        return sb.toString()
    }

    fun words(query: String): List<String> =
        fold(query).split(' ').filter { it.isNotEmpty() }.distinct()
}
