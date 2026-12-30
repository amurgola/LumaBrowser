package com.lumabyte.luma.wear.host

import com.lumabyte.luma.mobile.host.HostStream
import org.json.JSONObject

class VoiceApi(private val host: HostAccess) {

    fun readiness(): VoiceReadiness {
        val json = host.requests.json("GET", "/sharing/voice/status", token = host.credential)
        return VoiceReadiness(json.optBoolean("shared"), engineReady(json.optJSONObject("stt")), engineReady(json.optJSONObject("tts")))
    }

    fun prewarm() {
        host.requests.json("POST", "/sharing/voice/prewarm", JSONObject(), host.credential)
    }

    fun transcribe(wav: ByteArray): String =
        host.requests.upload("/sharing/voice/transcribe", "audio/wav", wav, host.credential).optString("text").trim()

    fun synthesize(text: String): HostStream =
        host.requests.stream("/sharing/voice/synthesize", JSONObject().put("text", text), host.credential)

    private fun engineReady(view: JSONObject?): Boolean =
        view != null && view.optBoolean("runtimeReady") && (view.optJSONArray("models")?.length() ?: 0) > 0
}
