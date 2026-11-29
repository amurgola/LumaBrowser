package com.lumabyte.luma.mobile.events

import com.lumabyte.luma.mobile.host.HostConnections
import com.lumabyte.luma.mobile.host.ServerAddress
import java.io.IOException
import java.net.HttpURLConnection
import javax.net.ssl.SSLHandshakeException

class EventStreamClient(
    private val server: ServerAddress,
    private val credential: String,
    private val connections: HostConnections,
) {
    @Volatile private var connection: HttpURLConnection? = null
    @Volatile private var cancelled = false

    fun runOnce(lastEventId: String?, onOpen: () -> Unit, onEvent: (HostEvent) -> Unit): StreamOutcome {
        cancelled = false
        val started = System.currentTimeMillis()
        var opened = false
        return try {
            val conn = open(lastEventId)
            when (conn.responseCode) {
                HttpURLConnection.HTTP_UNAUTHORIZED -> StreamOutcome.SignedOut
                HttpURLConnection.HTTP_FORBIDDEN -> StreamOutcome.NotShared
                in 200..299 -> {
                    opened = true
                    onOpen()
                    read(conn, onEvent)
                    StreamOutcome.Dropped(System.currentTimeMillis() - started, "The host closed the stream.")
                }
                else -> StreamOutcome.Unreachable("The host answered ${conn.responseCode}.")
            }
        } catch (err: SSLHandshakeException) {
            if (cancelled) StreamOutcome.Cancelled else StreamOutcome.CertificateRejected
        } catch (err: IOException) {
            when {
                cancelled -> StreamOutcome.Cancelled
                opened -> StreamOutcome.Dropped(System.currentTimeMillis() - started, err.message ?: "connection lost")
                else -> StreamOutcome.Unreachable(err.message ?: err.javaClass.simpleName)
            }
        } finally {
            connection?.disconnect()
            connection = null
        }
    }

    fun cancel() {
        cancelled = true
        connection?.disconnect()
    }

    private fun open(lastEventId: String?): HttpURLConnection {
        val conn = connections.open(server.resolve(PATH), readTimeoutMs = READ_TIMEOUT_MS)
        connection = conn
        conn.setRequestProperty("Accept", "text/event-stream")
        conn.setRequestProperty("Authorization", "Bearer $credential")
        if (!lastEventId.isNullOrEmpty()) conn.setRequestProperty("Last-Event-ID", lastEventId)
        return conn
    }

    private fun read(conn: HttpURLConnection, onEvent: (HostEvent) -> Unit) {
        val parser = SseParser()
        conn.inputStream.bufferedReader(Charsets.UTF_8).use { reader ->
            while (!cancelled) {
                val line = reader.readLine() ?: break
                val frame = parser.feed(line) ?: continue
                HostEvent.fromFrame(frame)?.let(onEvent)
            }
        }
    }

    companion object {
        const val PATH = "/sharing/events"
        const val READ_TIMEOUT_MS = 70_000
    }
}
