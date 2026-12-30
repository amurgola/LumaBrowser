package com.lumabyte.luma.wear.ui

import android.text.format.DateUtils
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.wear.compose.foundation.lazy.TransformingLazyColumn
import androidx.wear.compose.foundation.lazy.TransformingLazyColumnScope
import androidx.wear.compose.foundation.lazy.rememberTransformingLazyColumnState
import androidx.wear.compose.material3.ListHeader
import androidx.wear.compose.material3.ScreenScaffold
import androidx.wear.compose.material3.Text
import com.lumabyte.luma.wear.R
import com.lumabyte.luma.wear.chat.ConversationSummary

@Composable
fun HomeScreen(viewModel: HomeViewModel, hostName: String, onTalk: () -> Unit, onOpen: (ConversationSummary) -> Unit, onSettings: () -> Unit) {
    val recent by viewModel.recent.collectAsStateWithLifecycle()
    val kept by viewModel.conversationsKept.collectAsStateWithLifecycle()
    LifecycleResumeEffect(Unit) {
        viewModel.refresh()
        onPauseOrDispose {}
    }
    val list = rememberTransformingLazyColumnState()
    ScreenScaffold(scrollState = list, edgeButton = { TalkButton(onTalk) }) { padding ->
        TransformingLazyColumn(state = list, contentPadding = padding) {
            item { ListHeader { Text(hostName, style = LumaType.Title, color = LumaTheme.TextPrimary, maxLines = 1, overflow = TextOverflow.Ellipsis) } }
            if (kept) conversations(recent, onOpen) else item { Note(stringResource(R.string.home_not_kept)) }
            item { LumaRow(stringResource(R.string.settings_title), onSettings, raised = true) }
        }
    }
}

private fun TransformingLazyColumnScope.conversations(recent: Loadable<List<ConversationSummary>>, onOpen: (ConversationSummary) -> Unit) {
    when (recent) {
        Loadable.Loading -> item { Note(stringResource(R.string.loading)) }
        is Loadable.Failed -> item { Note(recent.message) }
        is Loadable.Ready -> {
            if (recent.value.isEmpty()) item { Note(stringResource(R.string.home_empty)) }
            items(recent.value.size, key = { recent.value[it].id }) { index -> ConversationRow(recent.value[index], onOpen) }
        }
    }
}

@Composable
private fun ConversationRow(conversation: ConversationSummary, onOpen: (ConversationSummary) -> Unit) {
    LumaRow(conversation.title, onClick = { onOpen(conversation) }, secondary = ageOf(conversation))
}

@Composable
private fun ageOf(conversation: ConversationSummary): String {
    val now = System.currentTimeMillis()
    if (now - conversation.updatedAtMs < DateUtils.MINUTE_IN_MILLIS) return stringResource(R.string.home_just_now)
    return DateUtils.getRelativeTimeSpanString(conversation.updatedAtMs, now, DateUtils.MINUTE_IN_MILLIS, DateUtils.FORMAT_ABBREV_RELATIVE).toString()
}
