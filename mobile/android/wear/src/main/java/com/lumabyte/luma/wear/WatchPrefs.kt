package com.lumabyte.luma.wear

import android.content.Context

class WatchPrefs(context: Context) {

    private val prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    var listenOnOpen: Boolean
        get() = prefs.getBoolean(LISTEN_ON_OPEN, true)
        set(value) = prefs.edit().putBoolean(LISTEN_ON_OPEN, value).apply()

    var conversationsShared: Boolean
        get() = prefs.getBoolean(CONVERSATIONS_SHARED, false)
        set(value) = prefs.edit().putBoolean(CONVERSATIONS_SHARED, value).apply()

    fun clear() {
        prefs.edit().clear().apply()
    }

    companion object {
        private const val PREFS = "luma.watch"
        private const val LISTEN_ON_OPEN = "listenOnOpen"
        private const val CONVERSATIONS_SHARED = "conversationsShared"
    }
}
