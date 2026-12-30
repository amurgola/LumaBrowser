package com.lumabyte.luma.wear.ui

import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.selection.toggleable
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import androidx.wear.compose.material3.Text

@Composable
fun ToggleRow(label: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        Modifier
            .fillMaxWidth()
            .heightIn(min = 52.dp)
            .clip(LumaTheme.CardShape)
            .background(LumaTheme.BgSurface)
            .border(LumaTheme.Hairline, LumaTheme.CardShape)
            .toggleable(checked, role = Role.Switch, onValueChange = onChange)
            .padding(horizontal = 14.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(label, modifier = Modifier.weight(1f).padding(end = 10.dp), style = LumaType.Label, color = LumaTheme.TextPrimary)
        Switch(checked)
    }
}

@Composable
private fun Switch(checked: Boolean) {
    val track by animateColorAsState(if (checked) LumaTheme.Accent else LumaTheme.BgSurface2, label = "track")
    val thumb by animateColorAsState(if (checked) LumaTheme.OnAccent else LumaTheme.TextSecondary, label = "thumb")
    val offset by animateDpAsState(if (checked) 16.dp else 0.dp, label = "thumb offset")
    Box(Modifier.size(width = 36.dp, height = 20.dp).background(track, CircleShape).border(LumaTheme.Hairline, CircleShape).padding(3.dp)) {
        Box(Modifier.offset(x = offset).size(14.dp).background(thumb, CircleShape))
    }
}
