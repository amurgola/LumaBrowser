package com.lumabyte.luma.bridge

import com.google.gson.JsonObject
import java.util.UUID
import java.util.concurrent.CompletableFuture
import java.util.concurrent.ConcurrentHashMap

class EditorRequestBook {
    class Call(val requestId: String, val answer: CompletableFuture<JsonObject?>)

    private val pending = ConcurrentHashMap<String, CompletableFuture<JsonObject?>>()

    fun open(): Call {
        val call = Call(ID_PREFIX + UUID.randomUUID(), CompletableFuture())
        pending[call.requestId] = call.answer
        return call
    }

    fun settle(payload: JsonObject?): Boolean {
        val requestId = payload?.get("requestId")?.takeIf { it.isJsonPrimitive }?.asString ?: return false
        if (!requestId.startsWith(ID_PREFIX)) return false
        pending.remove(requestId)?.complete(payload.get("body")?.takeIf { it.isJsonObject }?.asJsonObject)
        return true
    }

    fun drop(requestId: String) {
        pending.remove(requestId)?.cancel(false)
    }

    fun failAll(reason: String) {
        for (requestId in pending.keys.toList()) pending.remove(requestId)?.completeExceptionally(IllegalStateException(reason))
    }

    private companion object {
        const val ID_PREFIX = "ide-"
    }
}
