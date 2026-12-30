package com.lumabyte.luma.wear.host

import com.lumabyte.luma.mobile.host.HostError
import com.lumabyte.luma.mobile.host.HostStream
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.channels.Channel
import kotlinx.coroutines.channels.awaitClose
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.buffer
import kotlinx.coroutines.flow.callbackFlow
import kotlinx.coroutines.launch
import java.io.IOException
import java.util.concurrent.atomic.AtomicReference

object StreamLines {

    fun of(open: () -> HostStream): Flow<String> = callbackFlow {
        val opened = AtomicReference<HostStream?>(null)
        launch(Dispatchers.IO) {
            try {
                val stream = open()
                opened.set(stream)
                if (isClosedForSend) stream.close()
                while (true) trySend(stream.readLine() ?: break)
                close()
            } catch (err: IOException) {
                close(HostError(CONNECTION_LOST))
            } catch (err: HostError) {
                close(err)
            }
        }
        awaitClose { opened.get()?.close() }
    }.buffer(Channel.UNLIMITED)

    const val CONNECTION_LOST = "The connection to your computer was lost."
}
