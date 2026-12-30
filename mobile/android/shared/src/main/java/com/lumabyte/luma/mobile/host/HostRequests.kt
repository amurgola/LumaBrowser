package com.lumabyte.luma.mobile.host

import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import javax.net.ssl.SSLHandshakeException

class HostRequests(private val server: ServerAddress, private val connections: HostConnections) {

    fun json(method: String, path: String, body: JSONObject? = null, token: String? = null): JSONObject {
        val connection = prepare(method, path, token, HostConnections.READ_TIMEOUT_MS)
        return guarded(connection, disconnectAfter = true) {
            if (body != null) send(connection, JSON_TYPE, body.toString().toByteArray(Charsets.UTF_8))
            readJson(connection)
        }
    }

    fun upload(path: String, contentType: String, bytes: ByteArray, token: String): JSONObject {
        val connection = prepare("POST", path, token, HostConnections.READ_TIMEOUT_MS)
        return guarded(connection, disconnectAfter = true) {
            send(connection, contentType, bytes)
            readJson(connection)
        }
    }

    fun stream(path: String, body: JSONObject, token: String, headers: Map<String, String> = emptyMap(), readTimeoutMs: Int = STREAM_READ_TIMEOUT_MS): HostStream {
        val connection = prepare("POST", path, token, readTimeoutMs)
        return guarded(connection, disconnectAfter = false) {
            for ((name, value) in headers) connection.setRequestProperty(name, value)
            send(connection, JSON_TYPE, body.toString().toByteArray(Charsets.UTF_8))
            if (connection.responseCode !in 200..299) readJson(connection)
            HostStream(connection)
        }
    }

    private fun prepare(method: String, path: String, token: String?, readTimeoutMs: Int): HttpURLConnection {
        val connection = connections.open(server.resolve(path), readTimeoutMs = readTimeoutMs)
        connection.requestMethod = method
        connection.setRequestProperty("Accept", "application/json")
        if (token != null) connection.setRequestProperty("Authorization", "Bearer $token")
        return connection
    }

    private fun <T> guarded(connection: HttpURLConnection, disconnectAfter: Boolean, exchange: () -> T): T {
        var succeeded = false
        try {
            val result = exchange()
            succeeded = true
            return result
        } catch (err: SSLHandshakeException) {
            throw HostError("The host's certificate is not trusted by this device.", 0, untrustedCertificate = true)
        } catch (err: HostError) {
            throw err
        } catch (err: IOException) {
            throw HostError("Could not reach ${server.baseUrl}: ${err.message ?: err.javaClass.simpleName}")
        } finally {
            if (disconnectAfter || !succeeded) connection.disconnect()
        }
    }

    private fun send(connection: HttpURLConnection, contentType: String, bytes: ByteArray) {
        connection.doOutput = true
        connection.setRequestProperty("Content-Type", contentType)
        connection.outputStream.use { it.write(bytes) }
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
        if (status !in 200..299) throw HostError(errorMessage(json, status), status, code = json.optString("code").ifEmpty { null })
        return json
    }

    private fun errorMessage(json: JSONObject, status: Int): String {
        val message = when (val error = json.opt("error")) {
            is JSONObject -> error.optString("message")
            is String -> error
            else -> ""
        }
        return message.ifEmpty { "The host refused the request (HTTP $status)." }
    }

    companion object {
        const val JSON_TYPE = "application/json"
        const val STREAM_READ_TIMEOUT_MS = 10 * 60 * 1000
    }
}
