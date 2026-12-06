package com.lumabyte.luma.mobile.web

import com.lumabyte.luma.mobile.host.ServerAddress
import java.net.URLDecoder

class DeepLinks(private val server: ServerAddress) {

    fun urlFor(path: String?): String = server.resolve(safePath(path))

    fun conversationOf(path: String?): String? {
        val safe = safePath(path)
        if (!safe.startsWith(CHAT_QUERY)) return null
        val value = safe.removePrefix(CHAT_QUERY).substringBefore('&').substringBefore('#')
        if (value.isEmpty()) return null
        return try {
            URLDecoder.decode(value, "UTF-8")
        } catch (_: IllegalArgumentException) {
            null
        }
    }

    fun isDashboard(path: String?): Boolean = safePath(path).startsWith(DASHBOARD_PATH)

    companion object {
        const val CHAT_PATH = "/"
        const val DASHBOARD_PATH = "/dashboard-ui/"
        const val VOICE_PATH = "/?voice=1"
        private const val CHAT_QUERY = "/?conversation="
        private const val ASSIST_ACTION = "android.intent.action.ASSIST"

        fun isVoice(path: String?): Boolean = safePath(path) == VOICE_PATH

        fun launchPath(action: String?, extraPath: String?): String? = when {
            action == ASSIST_ACTION -> VOICE_PATH
            extraPath != null -> safePath(extraPath)
            else -> null
        }

        fun safePath(path: String?): String {
            val text = path?.trim().orEmpty()
            if (!text.startsWith("/") || text.startsWith("//") || text.contains('\\') || text.any { it.isISOControl() }) return CHAT_PATH
            return text
        }
    }
}
