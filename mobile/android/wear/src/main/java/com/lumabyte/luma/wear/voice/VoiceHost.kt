package com.lumabyte.luma.wear.voice

import com.lumabyte.luma.wear.chat.ChatStreamEvent
import com.lumabyte.luma.wear.host.VoiceReadiness
import kotlinx.coroutines.flow.Flow

interface VoiceHost {

    suspend fun readiness(): VoiceReadiness

    suspend fun prewarm()

    suspend fun transcribe(wav: ByteArray): String

    fun reply(userText: String): Flow<ChatStreamEvent>

    suspend fun stopReply()
}
