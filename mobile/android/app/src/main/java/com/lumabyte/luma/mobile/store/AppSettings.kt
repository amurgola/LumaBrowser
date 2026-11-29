package com.lumabyte.luma.mobile.store

import android.content.Context
import com.lumabyte.luma.mobile.events.EventKind
import com.lumabyte.luma.mobile.host.ServerAddress

class AppSettings(context: Context) {

    private val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    val server: ServerAddress?
        get() = prefs.getString(SERVER, null)?.let { ServerAddress.parse(it) }

    val hostName: String
        get() = prefs.getString(HOST_NAME, null) ?: "LumaBrowser"

    val userName: String?
        get() = prefs.getString(USER_NAME, null)

    val pinnedFingerprint: String?
        get() = prefs.getString(PINNED_FINGERPRINT, null)

    val notificationsShared: Boolean
        get() = prefs.getBoolean(NOTIFICATIONS_SHARED, false)

    val dashboardShared: Boolean
        get() = prefs.getBoolean(DASHBOARD_SHARED, false)

    var lastEventId: String?
        get() = prefs.getString(LAST_EVENT_ID, null)
        set(value) = prefs.edit().putString(LAST_EVENT_ID, value).apply()

    fun signIn(server: ServerAddress, hostName: String, userName: String?, pinnedFingerprint: String?) {
        prefs.edit()
            .putString(SERVER, server.baseUrl)
            .putString(HOST_NAME, hostName)
            .putString(USER_NAME, userName)
            .putString(PINNED_FINGERPRINT, pinnedFingerprint)
            .remove(LAST_EVENT_ID)
            .apply()
    }

    fun setShared(notifications: Boolean, dashboard: Boolean) {
        prefs.edit().putBoolean(NOTIFICATIONS_SHARED, notifications).putBoolean(DASHBOARD_SHARED, dashboard).apply()
    }

    fun isKindShown(kind: EventKind): Boolean = prefs.getBoolean(KIND_PREFIX + kind.wire, true)

    fun setKindShown(kind: EventKind, shown: Boolean) {
        prefs.edit().putBoolean(KIND_PREFIX + kind.wire, shown).apply()
    }

    fun clear() {
        prefs.edit().clear().apply()
    }

    companion object {
        private const val PREFS = "luma.settings"
        private const val SERVER = "server"
        private const val HOST_NAME = "hostName"
        private const val USER_NAME = "userName"
        private const val PINNED_FINGERPRINT = "pinnedFingerprint"
        private const val NOTIFICATIONS_SHARED = "notificationsShared"
        private const val DASHBOARD_SHARED = "dashboardShared"
        private const val LAST_EVENT_ID = "lastEventId"
        private const val KIND_PREFIX = "kind."
    }
}
