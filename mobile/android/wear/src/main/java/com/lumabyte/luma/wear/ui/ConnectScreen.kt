package com.lumabyte.luma.wear.ui

import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.wear.compose.foundation.lazy.TransformingLazyColumn
import androidx.wear.compose.foundation.lazy.rememberTransformingLazyColumnState
import androidx.wear.compose.material3.Icon
import androidx.wear.compose.material3.ScreenScaffold
import com.lumabyte.luma.mobile.shared.R as SharedR
import com.lumabyte.luma.wear.R

@Composable
fun ConnectScreen(viewModel: ConnectViewModel) {
    val status by viewModel.status.collectAsStateWithLifecycle()
    val busy by viewModel.busy.collectAsStateWithLifecycle()
    LaunchedEffect(Unit) { viewModel.askPhone() }
    val list = rememberTransformingLazyColumnState()
    ScreenScaffold(scrollState = list) { padding ->
        TransformingLazyColumn(state = list, contentPadding = padding) {
            item { Icon(painterResource(SharedR.drawable.ic_luma_mark), contentDescription = null, modifier = Modifier.size(28.dp), tint = LumaTheme.TextPrimary) }
            item { Note(status) }
            if (!busy) item { LumaPrimaryButton(stringResource(R.string.connect_ask_again), onClick = viewModel::askPhone) }
        }
    }
}
