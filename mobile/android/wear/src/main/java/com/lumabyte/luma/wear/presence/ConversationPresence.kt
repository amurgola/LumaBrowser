package com.lumabyte.luma.wear.presence

import android.Manifest
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import androidx.core.app.NotificationCompat
import androidx.wear.ongoing.OngoingActivity
import androidx.wear.ongoing.Status
import com.lumabyte.luma.wear.R
import com.lumabyte.luma.wear.ui.WatchActivity

class ConversationPresence(private val context: Context) {

    private val manager = context.getSystemService(NotificationManager::class.java)

    fun show() {
        if (context.checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
        manager.createNotificationChannel(NotificationChannel(CHANNEL, context.getString(R.string.presence_channel), NotificationManager.IMPORTANCE_LOW))
        val notification = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.ic_mic)
            .setContentTitle(context.getString(R.string.presence_title))
            .setOngoing(true)
            .setCategory(NotificationCompat.CATEGORY_CALL)
        OngoingActivity.Builder(context, NOTIFICATION_ID, notification)
            .setStaticIcon(R.drawable.ic_mic)
            .setTouchIntent(returnToConversation())
            .setStatus(Status.Builder().addTemplate(context.getString(R.string.presence_title)).build())
            .build()
            .apply(context)
        manager.notify(NOTIFICATION_ID, notification.build())
    }

    fun hide() {
        manager.cancel(NOTIFICATION_ID)
    }

    private fun returnToConversation(): PendingIntent {
        val intent = Intent(context, WatchActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP)
        return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
    }

    companion object {
        private const val CHANNEL = "luma.conversation"
        private const val NOTIFICATION_ID = 7
    }
}
