package com.lumabyte.luma.wear.ui

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp
import androidx.wear.compose.material3.ColorScheme
import androidx.wear.compose.material3.MaterialTheme

object LumaTheme {

    val BgRoot = Color(0xFF0B1220)
    val BgSurface = Color(0xFF0F1627)
    val BgSurface2 = Color(0xFF172038)
    val BorderSoft = Color(0x12FFFFFF)
    val BorderStrong = Color(0x24FFFFFF)
    val TextPrimary = Color(0xFFE6E9F2)
    val TextSecondary = Color(0xFF8A95AD)
    val TextMuted = Color(0xFF76819B)
    val Accent = Color(0xFFF59034)
    val OnAccent = Color(0xFF1A1206)
    val Success = Color(0xFF6EC49C)
    val Danger = Color(0xFFF87171)
    val DangerDim = Color(0x1FF87171)

    val CardShape = RoundedCornerShape(12.dp)
    val BubbleShape = RoundedCornerShape(8.dp)
    val Hairline = BorderStroke(1.dp, BorderSoft)

    private val colors = ColorScheme(
        primary = Accent,
        primaryDim = Accent,
        primaryContainer = BgSurface2,
        onPrimary = OnAccent,
        onPrimaryContainer = TextPrimary,
        secondary = TextSecondary,
        secondaryDim = TextSecondary,
        secondaryContainer = BgSurface2,
        onSecondary = BgRoot,
        onSecondaryContainer = TextPrimary,
        tertiary = Success,
        tertiaryDim = Success,
        tertiaryContainer = BgSurface2,
        onTertiary = BgRoot,
        onTertiaryContainer = TextPrimary,
        surfaceContainerLow = BgSurface,
        surfaceContainer = BgSurface,
        surfaceContainerHigh = BgSurface2,
        onSurface = TextPrimary,
        onSurfaceVariant = TextSecondary,
        outline = BorderStrong,
        outlineVariant = BorderSoft,
        background = BgRoot,
        onBackground = TextPrimary,
        error = Danger,
        errorDim = Danger,
        errorContainer = DangerDim,
        onError = OnAccent,
        onErrorContainer = TextPrimary,
    )

    @Composable
    fun Apply(content: @Composable () -> Unit) {
        MaterialTheme(colorScheme = colors, content = content)
    }
}
