package com.lumabyte.luma.wear.ui

import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.wear.compose.foundation.lazy.TransformingLazyColumn
import androidx.wear.compose.foundation.lazy.rememberTransformingLazyColumnState
import androidx.wear.compose.material3.ListHeader
import androidx.wear.compose.material3.ScreenScaffold
import androidx.wear.compose.material3.Text
import com.lumabyte.luma.wear.R
import com.lumabyte.luma.wear.WatchApplication

@Composable
fun SettingsScreen() {
    val app = LocalContext.current.applicationContext as WatchApplication
    var listenOnOpen by remember { mutableStateOf(app.prefs.listenOnOpen) }
    val list = rememberTransformingLazyColumnState()
    ScreenScaffold(scrollState = list) { padding ->
        TransformingLazyColumn(state = list, contentPadding = padding) {
            item { ListHeader { Text(stringResource(R.string.settings_title), style = LumaType.Title, color = LumaTheme.TextPrimary) } }
            item { Note(connectionText(app)) }
            item {
                ToggleRow(stringResource(R.string.settings_listen_on_open), listenOnOpen) { on ->
                    listenOnOpen = on
                    app.prefs.listenOnOpen = on
                }
            }
            item { LumaRow(stringResource(R.string.settings_disconnect), app::forgetSignIn, raised = true) }
            item { Note(stringResource(R.string.settings_disconnect_note)) }
        }
    }
}

@Composable
private fun connectionText(app: WatchApplication): String {
    val settings = app.session.settings
    val who = settings.userName?.let { stringResource(R.string.settings_signed_in_as, it) } ?: stringResource(R.string.settings_paired)
    return listOf(settings.hostName, app.session.server?.baseUrl.orEmpty(), who).filter { it.isNotEmpty() }.joinToString("\n")
}
