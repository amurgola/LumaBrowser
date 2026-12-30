package com.lumabyte.luma.wear.ui

import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.style.TextOverflow
import androidx.wear.compose.material3.Button
import androidx.wear.compose.material3.ButtonDefaults
import androidx.wear.compose.material3.Text

@Composable
fun LumaRow(title: String, onClick: () -> Unit, secondary: String? = null, raised: Boolean = false) {
    Button(
        onClick = onClick,
        modifier = Modifier.fillMaxWidth(),
        shape = LumaTheme.CardShape,
        border = LumaTheme.Hairline,
        colors = ButtonDefaults.buttonColors(
            containerColor = if (raised) LumaTheme.BgSurface2 else LumaTheme.BgSurface,
            contentColor = LumaTheme.TextPrimary,
            secondaryContentColor = LumaTheme.TextSecondary,
        ),
        secondaryLabel = secondary?.let { { Text(it, style = LumaType.Meta, maxLines = 1, overflow = TextOverflow.Ellipsis) } },
        label = { Text(title, style = LumaType.Label, maxLines = 2, overflow = TextOverflow.Ellipsis) },
    )
}

@Composable
fun LumaPrimaryButton(label: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Button(
        onClick = onClick,
        modifier = modifier.fillMaxWidth(),
        shape = LumaTheme.CardShape,
        colors = ButtonDefaults.buttonColors(containerColor = LumaTheme.Accent, contentColor = LumaTheme.OnAccent, secondaryContentColor = Color.Unspecified),
        label = { Text(label, style = LumaType.Label) },
    )
}
