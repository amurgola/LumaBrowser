package com.lumabyte.luma.mobile.events

import org.json.JSONException
import org.json.JSONObject

data class HostEvent(val id: String, val kind: EventKind, val title: String, val body: String, val time: String, val path: String) {

    companion object {
        const val STREAM_TYPE = "luma"

        fun fromFrame(frame: SseFrame): HostEvent? {
            if (frame.event != STREAM_TYPE) return null
            return try {
                val json = JSONObject(frame.data)
                val id = frame.id ?: json.optString("id").ifEmpty { return null }
                HostEvent(
                    id = id,
                    kind = EventKind.fromWire(json.optString("kind")),
                    title = json.optString("title").ifEmpty { "LumaBrowser" },
                    body = json.optString("body"),
                    time = json.optString("time"),
                    path = json.optString("path").ifEmpty { "/" },
                )
            } catch (_: JSONException) {
                null
            }
        }
    }
}
