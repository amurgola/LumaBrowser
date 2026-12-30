package com.lumabyte.luma.wear.network

import android.content.Context
import android.net.ConnectivityManager
import android.net.Network
import android.net.NetworkCapabilities
import android.net.NetworkRequest
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.withTimeoutOrNull

class WifiLink(context: Context) {

    private val connectivity = context.getSystemService(ConnectivityManager::class.java)
    private var callback: ConnectivityManager.NetworkCallback? = null

    val throughPhone: Boolean
        get() = connectivity.getNetworkCapabilities(connectivity.activeNetwork)?.hasTransport(NetworkCapabilities.TRANSPORT_BLUETOOTH) == true

    suspend fun acquire(waitMs: Long): Boolean {
        release()
        val arrived = CompletableDeferred<Boolean>()
        val watching = object : ConnectivityManager.NetworkCallback() {
            override fun onAvailable(network: Network) {
                connectivity.bindProcessToNetwork(network)
                arrived.complete(true)
            }

            override fun onLost(network: Network) {
                connectivity.bindProcessToNetwork(null)
            }
        }
        callback = watching
        try {
            connectivity.requestNetwork(NetworkRequest.Builder().addTransportType(NetworkCapabilities.TRANSPORT_WIFI).addCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET).build(), watching)
        } catch (_: SecurityException) {
            callback = null
            return false
        }
        return withTimeoutOrNull(waitMs) { arrived.await() } ?: false
    }

    fun release() {
        val watching = callback ?: return
        callback = null
        connectivity.bindProcessToNetwork(null)
        try {
            connectivity.unregisterNetworkCallback(watching)
        } catch (_: IllegalArgumentException) {
        }
    }
}
