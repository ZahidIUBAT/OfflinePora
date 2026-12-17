package com.zahidiubat.offlinepora.ui

import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Dp
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sin

/**
 * A "squircle" (superellipse) rounded rectangle: the corners curve gradually instead of
 * meeting a circular arc, which is the softer, more modern outline. Radius is clamped to half
 * the shorter side, so a huge radius (999.dp) becomes a clean pill.
 */
fun SquircleShape(radius: Dp): Shape = SquircleRect(radius)

private class SquircleRect(private val radius: Dp) : Shape {
    // Exponent 0.5 ⇔ superellipse with n = 4 (a squircle; a circle is 1.0).
    private val k = 0.5

    override fun createOutline(
        size: androidx.compose.ui.geometry.Size,
        layoutDirection: androidx.compose.ui.unit.LayoutDirection,
        density: androidx.compose.ui.unit.Density,
    ): androidx.compose.ui.graphics.Outline {
        val w = size.width
        val h = size.height
        val r = with(density) { radius.toPx() }.coerceIn(0f, minOf(w, h) / 2f)
        val steps = 24
        val path = androidx.compose.ui.graphics.Path()
        // Corner points: centre (cx, cy), outward direction (dx, dy), angle sweep.
        fun corner(cx: Float, cy: Float, dx: Float, dy: Float, from: Double, to: Double, first: Boolean) {
            for (i in 0..steps) {
                val t = from + (to - from) * i / steps
                val x = cx + dx * r * cos(t).pow(k).toFloat()
                val y = cy + dy * r * sin(t).pow(k).toFloat()
                if (first && i == 0) path.moveTo(x, y) else path.lineTo(x, y)
            }
        }
        val q = PI / 2
        corner(r, r, -1f, -1f, 0.0, q, first = true)          // top-left: left edge → top edge
        corner(w - r, r, 1f, -1f, q, 0.0, first = false)      // top-right
        corner(w - r, h - r, 1f, 1f, 0.0, q, first = false)   // bottom-right
        corner(r, h - r, -1f, 1f, q, 0.0, first = false)      // bottom-left
        path.close()
        return androidx.compose.ui.graphics.Outline.Generic(path)
    }
}
