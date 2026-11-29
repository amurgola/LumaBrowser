package com.lumabyte.luma.mobile.events

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network

class NetworkWatcher(context: Context, private val onAvailable: () -> Unit, private val onLost: () -> Unit) {

    private val connectivity = context.getSystemService(ConnectivityManager::class.java)
    private var callback: ConnectivityManager.NetworkCallback? = null
    @Volatile var hasNetwork: Boolean = true
        private set

    fun start() {
        if (callback != null) return
        hasNetwork = connectivity.activeNetwork != null
        val watcher = object : ConnectivityManager.NetworkCallback() {
            private var current: Network? = null

            override fun onAvailable(network: Network) {
                val changed = current != null && current != network
                current = network
                hasNetwork = true
                if (changed || !wasUp) onAvailable()
                wasUp = true
            }

            override fun onLost(network: Network) {
                if (network != current) return
                current = null
                hasNetwork = false
                wasUp = false
                onLost()
            }

            private var wasUp = hasNetwork
        }
        connectivity.registerDefaultNetworkCallback(watcher)
        callback = watcher
    }

    fun stop() {
        callback?.let { connectivity.unregisterNetworkCallback(it) }
        callback = null
    }
}
