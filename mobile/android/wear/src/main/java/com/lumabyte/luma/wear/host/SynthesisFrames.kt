package com.lumabyte.luma.wear.host

import org.json.JSONObject
import java.util.Base64

object SynthesisFrames {

    const val DEFAULT_SAMPLE_RATE = 24000

    fun parse(line: String): SynthesisEvent? {
        val json = objectOf(line) ?: return null
        val payload = json.optJSONObject("payload") ?: JSONObject()
        return when (json.optString("type")) {
            "chunk" -> audioOf(payload)
            "done" -> SynthesisEvent.Done
            "error" -> SynthesisEvent.Failed(payload.optString("message").ifEmpty { "Speech failed on the host." })
            else -> null
        }
    }

    private fun audioOf(payload: JSONObject): SynthesisEvent? {
        val pcm = try {
            Base64.getDecoder().decode(payload.optString("pcm"))
        } catch (_: IllegalArgumentException) {
            return null
        }
        if (pcm.isEmpty()) return null
        val sampleRate = payload.optInt("sampleRate", 0).takeIf { it > 0 } ?: DEFAULT_SAMPLE_RATE
        return SynthesisEvent.Audio(sampleRate, pcm)
    }

    private fun objectOf(line: String): JSONObject? {
        val text = line.trim()
        if (text.isEmpty()) return null
        return try {
            JSONObject(text)
        } catch (_: Exception) {
            null
        }
    }
}
