package com.lumabyte.luma.mobile.host

import java.io.BufferedReader
import java.io.Closeable
import java.io.IOException
import java.net.HttpURLConnection

class HostStream(private val connection: HttpURLConnection) : Closeable {

    private val reader: BufferedReader = connection.inputStream.bufferedReader(Charsets.UTF_8)
    @Volatile private var closed = false

    fun readLine(): String? = try {
        if (closed) null else reader.readLine()
    } catch (err: IOException) {
        if (closed) null else throw err
    }

    override fun close() {
        closed = true
        connection.disconnect()
    }
}
