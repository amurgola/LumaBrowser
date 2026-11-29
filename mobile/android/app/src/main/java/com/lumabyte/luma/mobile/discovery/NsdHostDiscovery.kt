package com.lumabyte.luma.mobile.discovery

import android.content.Context
import android.net.nsd.NsdManager
import android.net.nsd.NsdServiceInfo
import android.os.Build
import android.os.Handler
import android.os.Looper
import java.util.ArrayDeque
import java.util.concurrent.Executor

class NsdHostDiscovery(context: Context) : HostDiscovery {

    private val nsd = context.getSystemService(NsdManager::class.java)
    private val main = Handler(Looper.getMainLooper())
    private val mainExecutor = Executor { main.post(it) }
    private var listener: HostDiscovery.Listener? = null
    private var discovery: NsdManager.DiscoveryListener? = null
    private val infoCallbacks = mutableMapOf<String, NsdManager.ServiceInfoCallback>()
    private val resolveQueue = ArrayDeque<NsdServiceInfo>()
    private var resolving = false

    override fun start(listener: HostDiscovery.Listener) {
        stop()
        this.listener = listener
        val browse = BrowseListener()
        discovery = browse
        try {
            nsd.discoverServices(SERVICE_TYPE, NsdManager.PROTOCOL_DNS_SD, browse)
        } catch (err: Exception) {
            discovery = null
            listener.onUnavailable(err.message ?: "discovery failed")
        }
    }

    override fun stop() {
        discovery?.let { runCatching { nsd.stopServiceDiscovery(it) } }
        discovery = null
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            for (callback in infoCallbacks.values) runCatching { nsd.unregisterServiceInfoCallback(callback) }
        }
        infoCallbacks.clear()
        resolveQueue.clear()
        resolving = false
        listener = null
    }

    private fun track(service: NsdServiceInfo) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) follow(service) else queueResolve(service)
    }

    private fun follow(service: NsdServiceInfo) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.UPSIDE_DOWN_CAKE || infoCallbacks.containsKey(service.serviceName)) return
        val callback = object : NsdManager.ServiceInfoCallback {
            override fun onServiceInfoCallbackRegistrationFailed(errorCode: Int) {}
            override fun onServiceUpdated(info: NsdServiceInfo) { report(info) }
            override fun onServiceLost() { listener?.onLost(service.serviceName) }
            override fun onServiceInfoCallbackUnregistered() {}
        }
        infoCallbacks[service.serviceName] = callback
        runCatching { nsd.registerServiceInfoCallback(service, mainExecutor, callback) }
    }

    @Suppress("DEPRECATION")
    private fun queueResolve(service: NsdServiceInfo) {
        resolveQueue.add(service)
        if (resolving) return
        val next = resolveQueue.poll() ?: return
        resolving = true
        nsd.resolveService(next, object : NsdManager.ResolveListener {
            override fun onResolveFailed(info: NsdServiceInfo, errorCode: Int) {
                main.post { resolveNext() }
            }

            override fun onServiceResolved(info: NsdServiceInfo) {
                main.post {
                    report(info)
                    resolveNext()
                }
            }
        })
    }

    private fun resolveNext() {
        resolving = false
        resolveQueue.poll()?.let { queueResolve(it) }
    }

    private fun report(info: NsdServiceInfo) {
        listener?.onFound(ServiceRecord(info.serviceName, addressesOf(info), info.port, txtOf(info)))
    }

    @Suppress("DEPRECATION")
    private fun addressesOf(info: NsdServiceInfo): List<String> {
        val addresses = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) info.hostAddresses else listOfNotNull(info.host)
        return addresses.mapNotNull { it.hostAddress?.substringBefore('%') }.distinct()
    }

    private fun txtOf(info: NsdServiceInfo): Map<String, String> =
        info.attributes.mapValues { (_, value) -> value?.toString(Charsets.UTF_8).orEmpty() }

    private inner class BrowseListener : NsdManager.DiscoveryListener {
        override fun onDiscoveryStarted(serviceType: String) {}
        override fun onDiscoveryStopped(serviceType: String) {}
        override fun onServiceFound(service: NsdServiceInfo) { main.post { if (listener != null) track(service) } }
        override fun onServiceLost(service: NsdServiceInfo) { main.post { listener?.onLost(service.serviceName) } }
        override fun onStartDiscoveryFailed(serviceType: String, errorCode: Int) {
            main.post { listener?.onUnavailable("discovery failed ($errorCode)") }
        }
        override fun onStopDiscoveryFailed(serviceType: String, errorCode: Int) {}
    }

    companion object {
        const val SERVICE_TYPE = "_lumabrowser._tcp"
    }
}
