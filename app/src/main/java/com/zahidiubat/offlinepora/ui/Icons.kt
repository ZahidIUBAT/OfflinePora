package com.zahidiubat.offlinepora.ui

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import com.zahidiubat.offlinepora.R

/** The site's own book icon art (assets/icons/icons.svg symbols rendered to PNG). */
@Composable
fun BookIcon(iconName: String, colorHex: String, size: Dp = 52.dp, modifier: Modifier = Modifier) {
    val tint = parseColor(colorHex)
    Box(
        modifier = modifier
            .size(size)
            .clip(RoundedCornerShape(size * 0.28f))
            .background(tint.copy(alpha = 0.14f)),
        contentAlignment = Alignment.Center,
    ) {
        Image(
            painter = painterResource(bookIconRes(iconName)),
            contentDescription = null,
            modifier = Modifier.size(size * 0.78f),
        )
    }
}

/** Small circular chip with a material icon; used for stat rows and badges. */
@Composable
fun IconBadge(
    iconRes: Int,
    tint: Color,
    size: Dp = 36.dp,
    modifier: Modifier = Modifier,
) {
    Box(
        modifier = modifier
            .size(size)
            .clip(RoundedCornerShape(size * 0.3f))
            .background(tint.copy(alpha = 0.13f)),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            painter = painterResource(iconRes),
            contentDescription = null,
            tint = tint,
            modifier = Modifier.size(size * 0.56f),
        )
    }
}

val LocalCore = MaterialTheme
