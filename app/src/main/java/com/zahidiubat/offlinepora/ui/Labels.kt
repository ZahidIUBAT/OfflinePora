package com.zahidiubat.offlinepora.ui

import com.zahidiubat.offlinepora.AppController
import com.zahidiubat.offlinepora.core.BookInfo
import com.zahidiubat.offlinepora.core.ClassInfo
import com.zahidiubat.offlinepora.core.UiLang

/**
 * The interface can be switched between Bangla and English (Settings → ভাষা / Language).
 * UI strings go through [tr]; class and book names use the site's own translation table
 * (assets/site/en.tsv) when English is selected. Lesson content itself is always the
 * site's original page.
 */

/** Class label in the current UI language ("ষষ্ঠ শ্রেণি" / "Class 6"). */
fun classLabel(controller: AppController, cl: ClassInfo): String =
    if (UiLang.english) controller.classEnglish[cl.n] ?: cl.label else cl.label

/** Book title in the current UI language ("প্রাথমিক গণিত" / "Primary Mathematics"). */
fun bookTitle(controller: AppController, book: BookInfo): String =
    if (UiLang.english) controller.bookEnglish[book.index] ?: book.title else book.title

/** Short class chip label ("৬য়" / "6", "৯ম–১০ম" / "9–10"). */
fun classChipLabel(controller: AppController, cl: ClassInfo): String =
    if (UiLang.english) {
        when (cl.n) {
            9 -> "9–10"
            11 -> "11–12"
            else -> cl.n.toString()
        }
    } else when (cl.n) {
        9 -> "৯ম–১০ম"
        11 -> "১১শ–১২শ"
        else -> toBn(cl.n) + "য়"
    }
