package com.lumabyte.luma.wear.chat

import com.lumabyte.luma.mobile.events.SseParser
import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.wear.host.ChatApi
import com.lumabyte.luma.wear.host.StreamLines
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.flow
import kotlinx.coroutines.flow.flowOn
import kotlinx.coroutines.flow.transformWhile
import java.util.UUID

class ChatThread(
    private val chat: ChatApi,
    private val hostKept: Boolean,
    conversationId: String? = null,
    private val conversationModel: String? = null,
) {

    @Volatile
    var conversationId: String? = conversationId
        private set

    private val history = mutableListOf<ChatMessage>()
    @Volatile private var model: String? = null
    @Volatile private var liveTurnId: String? = null

    fun send(userText: String): Flow<ChatStreamEvent> = flow {
        val request = ChatTurnRequest(modelForTurn(), userText, history.toList(), hostKept, conversationId)
        val turnId = "turn_" + UUID.randomUUID()
        val answer = ReplyText()
        val parser = SseParser()
        var refused = false
        liveTurnId = turnId
        try {
            StreamLines.of { chat.openTurn(request, turnId) }
                .transformWhile { line ->
                    val event = parser.feed(line)?.let { ChatStreamFrames.parse(it.data) }
                    if (event != null) emit(event)
                    event != ChatStreamEvent.Done
                }
                .collect { event ->
                    answer.accept(event)
                    if (event is ChatStreamEvent.Stored) conversationId = event.conversationId
                    emit(event)
                }
        } catch (err: HostError) {
            refused = answer.text.isEmpty()
            throw err
        } finally {
            liveTurnId = null
            if (!refused) remember(userText, answer.text)
        }
    }.flowOn(Dispatchers.IO)

    fun stop() {
        val turnId = liveTurnId ?: return
        chat.stop(turnId)
    }

    private fun modelForTurn(): String {
        model?.let { return it }
        val picked = ChatModel.pick(chat.models(), conversationModel) ?: throw HostError(NO_MODEL)
        model = picked
        return picked
    }

    private fun remember(userText: String, answer: String) {
        if (hostKept) return
        history.add(ChatMessage(ChatMessage.USER, userText))
        if (answer.isNotBlank()) history.add(ChatMessage(ChatMessage.ASSISTANT, answer))
    }

    companion object {
        const val NO_MODEL = "Your computer shares no model with this watch."
    }
}
