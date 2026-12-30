package com.lumabyte.luma.mobile.link

import com.lumabyte.luma.mobile.host.ServerAddress
import com.lumabyte.luma.mobile.store.Session
import org.json.JSONObject

data class SessionHandoff(val server: String, val credential: String, val hostName: String, val userName: String?, val pinnedFingerprint: String?) {

    fun encode(): ByteArray = JSONObject()
        .put(SERVER, server)
        .put(CREDENTIAL, credential)
        .put(HOST_NAME, hostName)
        .put(USER_NAME, userName ?: JSONObject.NULL)
        .put(PINNED_FINGERPRINT, pinnedFingerprint ?: JSONObject.NULL)
        .toString()
        .toByteArray(Charsets.UTF_8)

    fun applyTo(session: Session): Boolean {
        val address = ServerAddress.parse(server) ?: return false
        session.signIn(address, credential, hostName, userName, pinnedFingerprint)
        return true
    }

    companion object {
        const val REQUEST_PATH = "/luma/session"
        const val PUSH_PATH = "/luma/session/update"
        private const val SERVER = "server"
        private const val CREDENTIAL = "credential"
        private const val HOST_NAME = "hostName"
        private const val USER_NAME = "userName"
        private const val PINNED_FINGERPRINT = "pinnedFingerprint"

        fun of(session: Session): SessionHandoff? {
            val server = session.server ?: return null
            val credential = session.credential ?: return null
            val settings = session.settings
            return SessionHandoff(server.baseUrl, credential, settings.hostName, settings.userName, settings.pinnedFingerprint)
        }

        fun decode(bytes: ByteArray?): SessionHandoff? {
            if (bytes == null || bytes.isEmpty()) return null
            val json = try {
                JSONObject(String(bytes, Charsets.UTF_8))
            } catch (_: Exception) {
                return null
            }
            val server = json.optString(SERVER)
            val credential = json.optString(CREDENTIAL)
            if (ServerAddress.parse(server) == null || credential.isEmpty()) return null
            return SessionHandoff(server, credential, json.optString(HOST_NAME).ifEmpty { "LumaBrowser" }, textOrNull(json, USER_NAME), textOrNull(json, PINNED_FINGERPRINT))
        }

        private fun textOrNull(json: JSONObject, key: String): String? =
            if (json.isNull(key)) null else json.optString(key).ifEmpty { null }
    }
}
