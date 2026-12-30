package com.lumabyte.luma.wear.link

import com.google.android.gms.wearable.MessageEvent
import com.google.android.gms.wearable.WearableListenerService
import com.lumabyte.luma.mobile.link.SessionHandoff
import com.lumabyte.luma.wear.WatchApplication

class SessionUpdateService : WearableListenerService() {

    override fun onMessageReceived(event: MessageEvent) {
        if (event.path != SessionHandoff.PUSH_PATH) return
        val app = application as WatchApplication
        val handoff = SessionHandoff.decode(event.data) ?: return app.forgetSignIn()
        if (handoff.applyTo(app.session)) app.signInChanged()
    }
}
