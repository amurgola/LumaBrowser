package com.lumabyte.luma.mobile.watch

import android.content.Context
import com.google.android.gms.wearable.Wearable
import com.lumabyte.luma.mobile.link.SessionHandoff
import com.lumabyte.luma.mobile.store.Session

class WatchLink(private val context: Context) {

    fun tellWatches(onTold: (Int) -> Unit = {}) {
        val payload = SessionHandoff.of(Session(context))?.encode() ?: ByteArray(0)
        try {
            Wearable.getNodeClient(context).connectedNodes
                .addOnSuccessListener { nodes ->
                    val nearby = nodes.filter { it.isNearby }
                    for (watch in nearby) Wearable.getMessageClient(context).sendMessage(watch.id, SessionHandoff.PUSH_PATH, payload)
                    onTold(nearby.size)
                }
                .addOnFailureListener { onTold(0) }
        } catch (_: Exception) {
            onTold(0)
        }
    }
}
