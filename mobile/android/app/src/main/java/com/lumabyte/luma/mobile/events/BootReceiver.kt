package com.lumabyte.luma.mobile.events

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import com.lumabyte.luma.mobile.store.Session

class BootReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_BOOT_COMPLETED && intent.action != Intent.ACTION_MY_PACKAGE_REPLACED) return
        val session = Session(context)
        if (session.isSignedIn && session.settings.notificationsShared) EventService.start(context)
    }
}
