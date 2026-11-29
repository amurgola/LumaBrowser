package com.lumabyte.luma.mobile.events

class SseParser {
    var lastEventId: String? = null
        private set
    var retryMs: Long? = null
        private set

    private var eventType = ""
    private val data = StringBuilder()
    private var hasData = false

    fun feed(line: String): SseFrame? {
        if (line.isEmpty()) return dispatch()
        if (line.startsWith(":")) return null
        val colon = line.indexOf(':')
        val field = if (colon == -1) line else line.substring(0, colon)
        var value = if (colon == -1) "" else line.substring(colon + 1)
        if (value.startsWith(" ")) value = value.substring(1)
        apply(field, value)
        return null
    }

    private fun apply(field: String, value: String) {
        when (field) {
            "id" -> if (!value.contains('\u0000')) lastEventId = value
            "event" -> eventType = value
            "data" -> {
                if (hasData) data.append('\n')
                data.append(value)
                hasData = true
            }
            "retry" -> value.toLongOrNull()?.let { retryMs = it }
        }
    }

    private fun dispatch(): SseFrame? {
        val frame = if (hasData) SseFrame(lastEventId, eventType.ifEmpty { DEFAULT_TYPE }, data.toString()) else null
        eventType = ""
        data.setLength(0)
        hasData = false
        return frame
    }

    companion object {
        const val DEFAULT_TYPE = "message"
    }
}
