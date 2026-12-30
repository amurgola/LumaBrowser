package com.lumabyte.luma.wear.host

import com.lumabyte.luma.mobile.host.HostStream
import com.lumabyte.luma.wear.chat.ChatModel
import com.lumabyte.luma.wear.chat.ChatTurnRequest
import org.json.JSONObject

class ChatApi(private val host: HostAccess) {

    fun models(): List<ChatModel> {
        val list = host.requests.json("GET", "/sharing/llm/v1/models", token = host.credential).optJSONArray("data") ?: return emptyList()
        return (0 until list.length()).mapNotNull { index ->
            val model = list.optJSONObject(index)
            val ref = model?.optString("id").orEmpty()
            if (ref.isEmpty()) null else ChatModel(ref, model.optBoolean("luma_current"))
        }
    }

    fun openTurn(request: ChatTurnRequest, turnId: String): HostStream =
        host.requests.stream("/sharing/llm/v1/chat/completions", request.toJson(), host.credential, mapOf(TURN_HEADER to turnId))

    fun stop(turnId: String) {
        host.requests.json("POST", "/sharing/llm/v1/chat/abort", JSONObject().put("id", turnId), host.credential)
    }

    companion object {
        private const val TURN_HEADER = "X-Luma-Turn-Id"
    }
}
