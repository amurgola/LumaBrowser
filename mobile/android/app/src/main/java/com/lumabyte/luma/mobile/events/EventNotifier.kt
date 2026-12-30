package com.lumabyte.luma.mobile.events

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import com.lumabyte.luma.mobile.shared.R as SharedR
import com.lumabyte.luma.mobile.store.AppSettings
import com.lumabyte.luma.mobile.web.AppVisibility
import com.lumabyte.luma.mobile.web.MainActivity

class EventNotifier(private val context: Context) {

    private val manager = context.getSystemService(NotificationManager::class.java)
    private val settings = AppSettings(context)

    fun ensureChannels() {
        val status = NotificationChannel(STATUS_CHANNEL, "Connection to the host", NotificationManager.IMPORTANCE_MIN)
        status.description = "The ongoing notice that keeps the connection open."
        status.setShowBadge(false)
        manager.createNotificationChannel(status)
        for (kind in EventKind.entries) manager.createNotificationChannel(NotificationChannel(kind.channelId, kind.label, kind.importance))
    }

    fun post(event: HostEvent) {
        if (!settings.isKindShown(event.kind.wire)) return
        if (event.kind == EventKind.CHAT_REPLY && AppVisibility.chatVisible) return
        val group = GROUP_PREFIX + event.kind.wire
        val notification = Notification.Builder(context, event.kind.channelId)
            .setSmallIcon(SharedR.drawable.ic_luma_mark)
            .setContentTitle(event.title)
            .setContentText(event.body)
            .setStyle(Notification.BigTextStyle().bigText(event.body))
            .setAutoCancel(true)
            .setGroup(group)
            .setCategory(categoryOf(event.kind))
            .setContentIntent(openPath(event.path, event.id.hashCode()))
            .build()
        manager.notify(event.id.hashCode(), notification)
        postSummary(event.kind, group)
    }

    fun status(text: String, ongoing: Boolean = true): Notification =
        Notification.Builder(context, STATUS_CHANNEL)
            .setSmallIcon(SharedR.drawable.ic_luma_mark)
            .setContentTitle(settings.hostName)
            .setContentText(text)
            .setOngoing(ongoing)
            .setContentIntent(openPath("/", STATUS_ID))
            .build()

    fun updateStatus(text: String, ongoing: Boolean = true) {
        manager.notify(STATUS_ID, status(text, ongoing))
    }

    private fun postSummary(kind: EventKind, group: String) {
        val summary = Notification.Builder(context, kind.channelId)
            .setSmallIcon(SharedR.drawable.ic_luma_mark)
            .setContentTitle(kind.label)
            .setGroup(group)
            .setGroupSummary(true)
            .setAutoCancel(true)
            .setContentIntent(openPath("/", group.hashCode()))
            .build()
        manager.notify(group.hashCode(), summary)
    }

    private fun openPath(path: String, requestCode: Int): PendingIntent {
        val intent = Intent(context, MainActivity::class.java)
            .putExtra(MainActivity.EXTRA_PATH, path)
            .addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        return PendingIntent.getActivity(context, requestCode, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }

    private fun categoryOf(kind: EventKind): String = when (kind) {
        EventKind.CHAT_REPLY, EventKind.NOTIFICATION, EventKind.HUB_ITEM -> Notification.CATEGORY_MESSAGE
        EventKind.WATCH -> Notification.CATEGORY_EVENT
        EventKind.APPROVAL -> Notification.CATEGORY_REMINDER
        EventKind.HUB_ALERT -> Notification.CATEGORY_ERROR
        else -> Notification.CATEGORY_STATUS
    }

    companion object {
        const val STATUS_CHANNEL = "luma.status"
        const val STATUS_ID = 1
        private const val GROUP_PREFIX = "luma.group."
    }
}
