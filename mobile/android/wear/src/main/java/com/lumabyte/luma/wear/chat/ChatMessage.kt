package com.lumabyte.luma.wear.chat

data class ChatMessage(val role: String, val content: String) {

    val isUser: Boolean
        get() = role == USER

    companion object {
        const val USER = "user"
        const val ASSISTANT = "assistant"
    }
}
