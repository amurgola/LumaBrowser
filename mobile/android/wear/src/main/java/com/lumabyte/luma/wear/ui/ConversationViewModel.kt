package com.lumabyte.luma.wear.ui

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.wear.WatchApplication
import com.lumabyte.luma.wear.chat.ChatMessage
import com.lumabyte.luma.wear.host.ConversationApi
import com.lumabyte.luma.wear.host.HostAccess
import com.lumabyte.luma.wear.voice.SpeechText
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class ConversationViewModel(application: Application, savedState: SavedStateHandle) : AndroidViewModel(application) {

    private val app = application as WatchApplication
    private val conversationId: String = savedState.get<String>(VoiceViewModel.CONVERSATION_ARG).orEmpty()
    private val messageState = MutableStateFlow<Loadable<List<ChatMessage>>>(Loadable.Loading)

    val messages: StateFlow<Loadable<List<ChatMessage>>> = messageState

    fun refresh() {
        val access = HostAccess.of(app.session) ?: return
        viewModelScope.launch {
            messageState.value = try {
                Loadable.Ready(withContext(Dispatchers.IO) { readable(ConversationApi(access).messages(conversationId)) })
            } catch (err: HostError) {
                Loadable.Failed(err.message ?: "")
            }
        }
    }

    private fun readable(messages: List<ChatMessage>): List<ChatMessage> =
        messages.takeLast(SHOWN_MESSAGES).map { it.copy(content = SpeechText.readable(it.content)) }.filter { it.content.isNotEmpty() }

    companion object {
        private const val SHOWN_MESSAGES = 30
    }
}
