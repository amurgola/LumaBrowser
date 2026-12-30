package com.lumabyte.luma.wear.voice

import com.lumabyte.luma.wear.chat.ChatStreamEvent
import com.lumabyte.luma.wear.chat.ChatThread
import com.lumabyte.luma.wear.host.ConversationApi
import com.lumabyte.luma.wear.host.VoiceApi
import com.lumabyte.luma.wear.host.VoiceReadiness
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.onCompletion
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

class HostVoice(
    private val voice: VoiceApi,
    private val thread: ChatThread,
    private val conversations: ConversationApi?,
    private val background: CoroutineScope,
) : VoiceHost {

    private var titled = false

    override suspend fun readiness(): VoiceReadiness = withContext(Dispatchers.IO) { voice.readiness() }

    override suspend fun prewarm() = withContext(Dispatchers.IO) { voice.prewarm() }

    override suspend fun transcribe(wav: ByteArray): String = withContext(Dispatchers.IO) { voice.transcribe(wav) }

    override fun reply(userText: String): Flow<ChatStreamEvent> =
        thread.send(userText).onCompletion { failure -> if (failure == null) titleOnce() }

    override suspend fun stopReply() = withContext(Dispatchers.IO) { thread.stop() }

    private fun titleOnce() {
        val conversationId = thread.conversationId
        if (titled || conversations == null || conversationId == null) return
        titled = true
        background.launch(Dispatchers.IO) { runCatching { conversations.autotitle(conversationId) } }
    }
}
