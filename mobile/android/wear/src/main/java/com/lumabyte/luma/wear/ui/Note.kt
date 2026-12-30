package com.lumabyte.luma.wear.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.wear.compose.material3.Text

@Composable
fun Note(text: String) {
    Text(text, modifier = Modifier.fillMaxWidth().padding(horizontal = 6.dp), textAlign = TextAlign.Center, style = LumaType.Helper, color = LumaTheme.TextSecondary)
}

@Composable
fun Callout(text: String, failure: Boolean, modifier: Modifier = Modifier) {
    Text(
        text,
        modifier = modifier
            .fillMaxWidth()
            .background(if (failure) LumaTheme.DangerDim else LumaTheme.BgSurface2, LumaTheme.BubbleShape)
            .padding(horizontal = 10.dp, vertical = 8.dp),
        textAlign = TextAlign.Center,
        style = LumaType.Helper,
        color = LumaTheme.TextPrimary,
    )
}
