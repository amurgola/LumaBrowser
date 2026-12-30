package com.lumabyte.luma.wear.ui

import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.wear.compose.material3.ButtonDefaults
import androidx.wear.compose.material3.EdgeButton
import androidx.wear.compose.material3.Icon
import com.lumabyte.luma.wear.R

@Composable
fun TalkButton(onTalk: () -> Unit) {
    EdgeButton(onClick = onTalk, colors = ButtonDefaults.buttonColors(containerColor = LumaTheme.Accent, contentColor = LumaTheme.OnAccent)) {
        Icon(painterResource(R.drawable.ic_mic), contentDescription = stringResource(R.string.talk), modifier = Modifier.size(24.dp), tint = LumaTheme.OnAccent)
    }
}
