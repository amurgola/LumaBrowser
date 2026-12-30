package com.lumabyte.luma.wear.chat

sealed interface ChatStreamEvent {
    data class Delta(val text: String) : ChatStreamEvent
    data class Rollback(val chars: Int) : ChatStreamEvent
    data class Stored(val conversationId: String) : ChatStreamEvent
    data object Working : ChatStreamEvent
    data object Done : ChatStreamEvent
}
