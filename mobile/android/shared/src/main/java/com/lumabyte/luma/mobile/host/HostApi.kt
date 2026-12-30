package com.lumabyte.luma.mobile.host

import org.json.JSONObject
import java.io.IOException

class HostApi(private val server: ServerAddress, private val connections: HostConnections) {

    private val requests = HostRequests(server, connections)

    data class Info(val name: String, val enabled: Boolean, val tlsPort: Int?, val tlsFingerprint: String?)
    data class Pairing(val token: String, val hostName: String, val user: String?)
    data class ClientInfo(val user: String?, val notifications: Boolean, val dashboard: Boolean, val conversations: Boolean)

    fun info(): Info {
        val json = requests.json("GET", "/sharing/info")
        val tls = json.optJSONObject("tls")
        val port = tls?.optInt("port", 0)?.takeIf { it in 1..65535 }
        val fingerprint = tls?.optString("fingerprint256")?.takeIf { it.isNotBlank() }
        return Info(json.optString("name").ifEmpty { "LumaBrowser" }, json.optBoolean("enabled", false), port, fingerprint)
    }

    fun servesWebClient(): Boolean {
        val connection = connections.open(server.resolve("/"))
        return try {
            connection.requestMethod = "GET"
            connection.responseCode in 200..299 && (connection.contentType ?: "").startsWith("text/html")
        } catch (_: IOException) {
            false
        } finally {
            connection.disconnect()
        }
    }

    fun pair(secret: String, peerHint: String): Pairing {
        val field = if (secret.startsWith(ACCESS_KEY_PREFIX)) "apiKey" else "pin"
        val body = JSONObject().put(field, secret).put("peerHint", peerHint)
        val json = requests.json("POST", "/sharing/pair", body)
        val token = json.optString("token").ifEmpty { throw HostError("The host sent no token.") }
        return Pairing(token, json.optString("name").ifEmpty { "LumaBrowser" }, json.optString("user").ifEmpty { null })
    }

    fun client(token: String): ClientInfo {
        val json = requests.json("GET", "/sharing/client", token = token)
        return ClientInfo(json.optString("user").ifEmpty { null }, json.optBoolean("notifications"), json.optBoolean("dashboard"), json.optBoolean("conversations"))
    }

    companion object {
        const val ACCESS_KEY_PREFIX = "lumauser_"
    }
}
