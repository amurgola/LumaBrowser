package com.lumabyte.luma.wear.chat

import org.json.JSONArray
import org.json.JSONObject

data class ChatTurnRequest(
    val model: String,
    val userMessage: String,
    val history: List<ChatMessage>,
    val hostKept: Boolean,
    val conversationId: String?,
) {

    fun toJson(): JSONObject {
        val body = JSONObject()
            .put("model", model)
            .put("messages", messages())
            .put("stream", true)
            .put("agent", true)
            .put("luma_voice", true)
        if (conversationId != null) body.put("luma_conversation_id", conversationId)
        if (hostKept) body.put("luma_host_conversation", true).put("luma_user_message", userMessage)
        return body
    }

    private fun messages(): JSONArray {
        val earlier = if (hostKept) emptyList() else history
        val all = earlier + ChatMessage(ChatMessage.USER, userMessage)
        return JSONArray(all.map { JSONObject().put("role", it.role).put("content", it.content) })
    }
}
