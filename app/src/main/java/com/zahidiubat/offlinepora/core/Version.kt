package com.zahidiubat.offlinepora.core

/** Version comparison for the in-app updater. Pure Kotlin, unit-testable. */
object Version {
    /** Semantic compare: "0.10.0" > "0.9.1"; ignores any "-suffix". */
    fun compare(a: String, b: String): Int {
        val pa = a.substringBefore('-').split('.').map { it.toIntOrNull() ?: 0 }
        val pb = b.substringBefore('-').split('.').map { it.toIntOrNull() ?: 0 }
        for (i in 0 until maxOf(pa.size, pb.size)) {
            val x = pa.getOrElse(i) { 0 }
            val y = pb.getOrElse(i) { 0 }
            if (x != y) return x.compareTo(y)
        }
        return 0
    }
}
