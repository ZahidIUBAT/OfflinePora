package com.zahidiubat.offlinepora.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp
import com.zahidiubat.offlinepora.R

object PoraColors {
    // Monochrome: neutral greys, black ink. Names are kept from the old palette so every
    // screen picks the new look up without per-screen edits.
    val Cream = Color(0xFFF2F2F2)
    val Paper = Color(0xFFFFFFFF)
    val PaperDeep = Color(0xFFE9E9E9)
    val Ink = Color(0xFF111111)
    val Ink2 = Color(0xFF4A4A4A)
    val Ink3 = Color(0xFF8A8A8A)
    val Accent = Color(0xFF111111)
    val AccentDeep = Color(0xFF111111)
    val Gold = Color(0xFF555555)
    val GoldSoft = Color(0xFFE2E2E2)
    val Leaf = Color(0xFF111111)
    val LeafSoft = Color(0xFFE2E2E2)
    val Red = Color(0xFF3A3A3A)
    val RedSoft = Color(0xFFE4E4E4)
    val Sky = Color(0xFF444444)
    val SkySoft = Color(0xFFE6E6E6)
    val Plum = Color(0xFF555555)
    val Edge = Color(0xFFD9D9D9)
}

val PoraFontFamily = FontFamily(
    Font(R.font.notoserifbengali_regular, FontWeight.Normal),
    Font(R.font.notoserifbengali_medium, FontWeight.Medium),
    Font(R.font.notoserifbengali_semibold, FontWeight.SemiBold),
    Font(R.font.notoserifbengali_bold, FontWeight.Bold),
    Font(R.font.notoserifbengali_extrabold, FontWeight.ExtraBold),
)

private val PoraTypography = Typography(
    displaySmall = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.ExtraBold, fontSize = 30.sp, lineHeight = 38.sp),
    headlineMedium = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.ExtraBold, fontSize = 25.sp, lineHeight = 33.sp),
    headlineSmall = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.Bold, fontSize = 21.sp, lineHeight = 29.sp),
    titleLarge = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.Bold, fontSize = 19.sp, lineHeight = 27.sp),
    titleMedium = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.Bold, fontSize = 17.sp, lineHeight = 25.sp),
    titleSmall = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.SemiBold, fontSize = 15.sp, lineHeight = 23.sp),
    bodyLarge = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.Normal, fontSize = 16.sp, lineHeight = 26.sp),
    bodyMedium = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.Normal, fontSize = 14.sp, lineHeight = 23.sp),
    bodySmall = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.Normal, fontSize = 12.5.sp, lineHeight = 19.sp),
    labelLarge = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.Bold, fontSize = 14.sp, lineHeight = 20.sp),
    labelMedium = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.SemiBold, fontSize = 12.5.sp, lineHeight = 18.sp),
    labelSmall = TextStyle(fontFamily = PoraFontFamily, fontWeight = FontWeight.SemiBold, fontSize = 11.sp, lineHeight = 16.sp),
)

private val PoraLightScheme = lightColorScheme(
    primary = PoraColors.AccentDeep,
    onPrimary = Color.White,
    primaryContainer = PoraColors.GoldSoft,
    onPrimaryContainer = PoraColors.Ink,
    secondary = PoraColors.Sky,
    onSecondary = Color.White,
    secondaryContainer = PoraColors.SkySoft,
    onSecondaryContainer = PoraColors.Ink,
    tertiary = PoraColors.Leaf,
    onTertiary = Color.White,
    tertiaryContainer = PoraColors.LeafSoft,
    onTertiaryContainer = PoraColors.Ink,
    background = PoraColors.Cream,
    onBackground = PoraColors.Ink,
    surface = PoraColors.Paper,
    onSurface = PoraColors.Ink,
    surfaceVariant = PoraColors.PaperDeep,
    onSurfaceVariant = PoraColors.Ink2,
    outline = PoraColors.Edge,
    outlineVariant = PoraColors.Edge,
    error = PoraColors.Red,
    onError = Color.White,
    errorContainer = PoraColors.RedSoft,
    onErrorContainer = PoraColors.Ink,
)

@Composable
fun PoraTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = PoraLightScheme,
        typography = PoraTypography,
        content = content,
    )
}
