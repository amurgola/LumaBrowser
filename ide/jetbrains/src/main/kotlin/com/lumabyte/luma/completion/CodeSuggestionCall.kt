package com.lumabyte.luma.completion

import com.google.gson.JsonArray
import com.google.gson.JsonObject

object CodeSuggestionCall {
    private const val PATH = "tools/suggestion"
    private const val TOOL = "suggestion"

    fun payload(requestId: String, code: CodeAtCaret, ideName: String): JsonObject = JsonObject().apply {
        addProperty("requestId", requestId)
        addProperty("method", "POST")
        addProperty("path", PATH)
        add("body", JsonObject().apply {
            add("context", context(code, ideName))
            add("args", args(code))
        })
    }

    fun suggestionOf(body: JsonObject?): String? {
        val succeeded = body?.get("success")?.takeIf { it.isJsonPrimitive }?.asBoolean ?: false
        if (!succeeded) return null
        val data = body.get("data")?.takeIf { it.isJsonObject }?.asJsonObject
        return data?.get("suggestion")?.takeIf { it.isJsonPrimitive }?.asString?.takeIf { it.isNotBlank() }
    }

    private fun context(code: CodeAtCaret, ideName: String) = JsonObject().apply {
        addProperty("contextType", "code")
        add("initiator", JsonObject().apply {
            addProperty("kind", "ide")
            addProperty("id", "jetbrains")
            addProperty("label", "$ideName editor")
        })
        add("tools", JsonArray().apply { add(TOOL) })
        addProperty("path", code.path)
        addProperty("language", code.language)
    }

    private fun args(code: CodeAtCaret) = JsonObject().apply {
        addProperty("before", code.before)
        addProperty("after", code.after)
    }
}
