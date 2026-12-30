package com.lumabyte.luma.mobile.watch

import com.google.android.gms.tasks.Task
import com.google.android.gms.tasks.Tasks
import com.google.android.gms.wearable.WearableListenerService
import com.lumabyte.luma.mobile.link.SessionHandoff
import com.lumabyte.luma.mobile.store.Session

class WatchSessionService : WearableListenerService() {

    override fun onRequest(nodeId: String, path: String, request: ByteArray): Task<ByteArray>? {
        if (path != SessionHandoff.REQUEST_PATH) return null
        return Tasks.forResult(SessionHandoff.of(Session(this))?.encode() ?: ByteArray(0))
    }
}
