package com.lumabyte.luma.wear.chat

import org.json.JSONObject

object ChatStreamFrames {

    private const val DONE = "[DONE]"
    private const val SIDE_CHANNEL = "luma.event"

    fun parse(data: String): ChatStreamEvent? {
        val text = data.trim()
        if (text == DONE) return ChatStreamEvent.Done
        val json = try {
            JSONObject(text)
        } catch (_: Exception) {
            return null
        }
        return if (json.optString("object") == SIDE_CHANNEL) sideChannel(json) else answerText(json)
    }

    private fun sideChannel(json: JSONObject): ChatStreamEvent? {
        val payload = json.optJSONObject("payload") ?: JSONObject()
        return when (json.optString("event")) {
            "rollback" -> payload.optInt("chars", 0).takeIf { it > 0 }?.let { ChatStreamEvent.Rollback(it) }
            "meta" -> payload.optString("conversationId").takeIf { it.isNotEmpty() }?.let { ChatStreamEvent.Stored(it) }
            "tool" -> ChatStreamEvent.Working
            else -> null
        }
    }

    private fun answerText(json: JSONObject): ChatStreamEvent? {
        val delta = json.optJSONArray("choices")?.optJSONObject(0)?.optJSONObject("delta") ?: return null
        val content = if (delta.isNull("content")) "" else delta.optString("content")
        return if (content.isEmpty()) null else ChatStreamEvent.Delta(content)
    }
}
