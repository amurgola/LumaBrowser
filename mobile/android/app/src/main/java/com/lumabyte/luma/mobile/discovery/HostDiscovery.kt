package com.lumabyte.luma.mobile.discovery

interface HostDiscovery {

    interface Listener {
        fun onFound(record: ServiceRecord)
        fun onLost(serviceName: String)

        fun onUnavailable(reason: String)
    }

    fun start(listener: Listener)

    fun stop()
}
