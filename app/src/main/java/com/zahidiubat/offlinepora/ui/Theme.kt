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
    val Cream = Color(0xFFFBF4E6)
    val Paper = Color(0xFFFFFCF2)
    val PaperDeep = Color(0xFFF4EAD4)
    val Ink = Color(0xFF1F2A44)
    val Ink2 = Color(0xFF5B6478)
    val Ink3 = Color(0xFF8A8FA0)
    val Accent = Color(0xFFFF8A3D)
    val AccentDeep = Color(0xFFE8702A)
    val Gold = Color(0xFFE8A317)
    val GoldSoft = Color(0xFFFBE7B5)
    val Leaf = Color(0xFF2F8F5B)
    val LeafSoft = Color(0xFFD5ECDC)
    val Red = Color(0xFFC4402F)
    val RedSoft = Color(0xFFF8DDD7)
    val Sky = Color(0xFF3A6FB0)
    val SkySoft = Color(0xFFDBE7F6)
    val Plum = Color(0xFF7A3E8E)
    val Edge = Color(0xFFE7DCC4)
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
