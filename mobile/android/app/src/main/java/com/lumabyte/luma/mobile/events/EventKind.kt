package com.lumabyte.luma.mobile.events

import android.app.NotificationManager

enum class EventKind(val wire: String, val channelId: String, val label: String, val importance: Int) {
    NOTIFICATION("notification", "luma.notification", "Web notifications", NotificationManager.IMPORTANCE_DEFAULT),
    HUB_ALERT("hub.alert", "luma.hub.alert", "Hub alerts", NotificationManager.IMPORTANCE_HIGH),
    HUB_ITEM("hub.item", "luma.hub.item", "Hub items", NotificationManager.IMPORTANCE_DEFAULT),
    APPROVAL("approval", "luma.approval", "Approvals", NotificationManager.IMPORTANCE_HIGH),
    CHAT_REPLY("chat.reply", "luma.chat.reply", "Chat replies", NotificationManager.IMPORTANCE_DEFAULT),
    WATCH("watch", "luma.watch", "Page watches", NotificationManager.IMPORTANCE_DEFAULT),
    APP("app", "luma.app", "App notices", NotificationManager.IMPORTANCE_LOW),
    OTHER("other", "luma.other", "Other", NotificationManager.IMPORTANCE_DEFAULT);

    companion object {
        fun fromWire(value: String?): EventKind = entries.firstOrNull { it.wire == value } ?: OTHER
    }
}
