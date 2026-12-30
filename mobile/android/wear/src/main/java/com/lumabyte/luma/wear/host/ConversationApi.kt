package com.lumabyte.luma.wear.host

import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.wear.chat.ChatMessage
import com.lumabyte.luma.wear.chat.ConversationSummary
import org.json.JSONArray
import org.json.JSONObject
import java.time.Instant

class ConversationApi(private val host: HostAccess) {

    fun recent(limit: Int = RECENT_LIMIT): List<ConversationSummary> {
        val rows = invoke("list", JSONObject().put("limit", limit)).optJSONArray("conversations") ?: return emptyList()
        return (0 until rows.length()).mapNotNull { index -> rows.optJSONObject(index)?.let { summaryOf(it) } }
    }

    fun messages(conversationId: String): List<ChatMessage> {
        val rows = invoke("messages", conversationId).optJSONArray("messages") ?: return emptyList()
        return (0 until rows.length()).mapNotNull { index -> rows.optJSONObject(index)?.let { messageOf(it) } }
    }

    fun autotitle(conversationId: String) {
        invoke("autotitle", conversationId)
    }

    private fun invoke(method: String, vararg args: Any): JSONObject {
        val body = JSONObject().put("method", method).put("args", JSONArray(args.toList()))
        val reply = host.requests.json("POST", "/sharing/conversations/invoke", body, host.credential)
        if (!reply.optBoolean("success", true)) throw HostError(reply.optString("error").ifEmpty { "The host refused the request." })
        return reply
    }

    private fun summaryOf(row: JSONObject): ConversationSummary? {
        val id = row.optString("id")
        if (id.isEmpty()) return null
        val title = if (row.isNull("title")) "" else row.optString("title")
        val model = if (row.isNull("modelRef")) null else row.optString("modelRef").ifEmpty { null }
        return ConversationSummary(id, title.ifBlank { UNTITLED }, model, millisOf(row.optString("updatedAt")), row.optString("mode", CHAT_MODE) in CONTINUABLE_MODES)
    }

    private fun messageOf(row: JSONObject): ChatMessage? {
        val role = row.optString("role")
        val content = if (row.isNull("content")) "" else row.optString("content")
        if (role != ChatMessage.USER && role != ChatMessage.ASSISTANT || content.isBlank()) return null
        return ChatMessage(role, content)
    }

    private fun millisOf(isoTime: String): Long = try {
        Instant.parse(isoTime).toEpochMilli()
    } catch (_: Exception) {
        0L
    }

    companion object {
        const val RECENT_LIMIT = 20
        const val UNTITLED = "New chat"
        private const val CHAT_MODE = "chat"
        private val CONTINUABLE_MODES = setOf(CHAT_MODE, "agent-chat")
    }
}
