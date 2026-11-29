package com.lumabyte.luma.mobile.host

import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import javax.net.ssl.SSLHandshakeException

class HostApi(private val server: ServerAddress, private val connections: HostConnections) {

    data class Info(val name: String, val enabled: Boolean, val tlsPort: Int?, val tlsFingerprint: String?)
    data class Pairing(val token: String, val hostName: String, val user: String?)
    data class ClientInfo(val user: String?, val notifications: Boolean, val dashboard: Boolean)

    fun info(): Info {
        val json = request("GET", "/sharing/info", null, null)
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
        val json = request("POST", "/sharing/pair", body, null)
        val token = json.optString("token").ifEmpty { throw HostError("The host sent no token.") }
        return Pairing(token, json.optString("name").ifEmpty { "LumaBrowser" }, json.optString("user").ifEmpty { null })
    }

    fun client(token: String): ClientInfo {
        val json = request("GET", "/sharing/client", null, token)
        return ClientInfo(json.optString("user").ifEmpty { null }, json.optBoolean("notifications"), json.optBoolean("dashboard"))
    }

    private fun request(method: String, path: String, body: JSONObject?, token: String?): JSONObject {
        val connection = connections.open(server.resolve(path))
        try {
            connection.requestMethod = method
            connection.setRequestProperty("Accept", "application/json")
            if (token != null) connection.setRequestProperty("Authorization", "Bearer $token")
            if (body != null) send(connection, body)
            return readJson(connection)
        } catch (err: SSLHandshakeException) {
            throw HostError("The host's certificate is not trusted by this phone.", 0, untrustedCertificate = true)
        } catch (err: HostError) {
            throw err
        } catch (err: IOException) {
            throw HostError("Could not reach ${server.baseUrl}: ${err.message ?: err.javaClass.simpleName}")
        } finally {
            connection.disconnect()
        }
    }

    private fun send(connection: HttpURLConnection, body: JSONObject) {
        connection.doOutput = true
        connection.setRequestProperty("Content-Type", "application/json")
        connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
    }

    private fun readJson(connection: HttpURLConnection): JSONObject {
        val status = connection.responseCode
        val stream = if (status in 200..299) connection.inputStream else connection.errorStream
        val text = stream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }.orEmpty()
        val json = try {
            JSONObject(text.ifEmpty { "{}" })
        } catch (_: Exception) {
            throw HostError("The address answered, but not as a LumaBrowser host (HTTP $status).", status)
        }
        if (status !in 200..299) throw HostError(errorMessage(json, status), status)
        return json
    }

    private fun errorMessage(json: JSONObject, status: Int): String {
        val error = json.opt("error")
        val message = when (error) {
            is JSONObject -> error.optString("message")
            is String -> error
            else -> ""
        }
        return message.ifEmpty { "The host refused the request (HTTP $status)." }
    }

    companion object {
        const val ACCESS_KEY_PREFIX = "lumauser_"
    }
}
