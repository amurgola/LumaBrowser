package com.lumabyte.luma.wear.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.wear.compose.foundation.lazy.TransformingLazyColumn
import androidx.wear.compose.foundation.lazy.rememberTransformingLazyColumnState
import androidx.wear.compose.material3.ListHeader
import androidx.wear.compose.material3.ScreenScaffold
import androidx.wear.compose.material3.Text
import com.lumabyte.luma.wear.R
import com.lumabyte.luma.wear.chat.ChatMessage

@Composable
fun ConversationScreen(viewModel: ConversationViewModel, title: String, onTalk: (() -> Unit)?) {
    val messages by viewModel.messages.collectAsStateWithLifecycle()
    LifecycleResumeEffect(Unit) {
        viewModel.refresh()
        onPauseOrDispose {}
    }
    val list = rememberTransformingLazyColumnState()
    val loaded = (messages as? Loadable.Ready)?.value
    LaunchedEffect(loaded?.size) { if (!loaded.isNullOrEmpty()) list.scrollToItem(loaded.size) }
    ScreenScaffold(scrollState = list, edgeButton = { if (onTalk != null) TalkButton(onTalk) }) { padding ->
        TransformingLazyColumn(state = list, contentPadding = padding) {
            item { ListHeader { Text(title, style = LumaType.Title, color = LumaTheme.TextPrimary, maxLines = 2, overflow = TextOverflow.Ellipsis) } }
            when (val state = messages) {
                Loadable.Loading -> item { Note(stringResource(R.string.loading)) }
                is Loadable.Failed -> item { Note(state.message) }
                is Loadable.Ready -> {
                    if (state.value.isEmpty()) item { Note(stringResource(R.string.conversation_empty)) }
                    items(state.value.size) { index -> Message(state.value[index]) }
                }
            }
            if (onTalk == null) item { Note(stringResource(R.string.conversation_host_only)) }
        }
    }
}

@Composable
private fun Message(message: ChatMessage) {
    if (!message.isUser) return Text(message.content, modifier = Modifier.fillMaxWidth().padding(horizontal = 6.dp, vertical = 2.dp), style = LumaType.Body, color = LumaTheme.TextPrimary)
    Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterEnd) {
        Text(
            message.content,
            modifier = Modifier.padding(start = 20.dp, end = 6.dp).background(LumaTheme.BgSurface2, LumaTheme.BubbleShape).padding(horizontal = 10.dp, vertical = 6.dp),
            style = LumaType.Body,
            color = LumaTheme.TextPrimary,
        )
    }
}
