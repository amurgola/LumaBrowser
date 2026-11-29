package com.lumabyte.luma.mobile.discovery

import com.lumabyte.luma.mobile.host.ServerAddress

data class DiscoveredHost(val key: String, val name: String, val addresses: List<String>, val port: Int, val tlsPort: Int?) {

    val address: String
        get() {
            val host = addresses.first()
            val hostPart = if (host.contains(':')) "[$host]" else host
            return "${ServerAddress.HTTP}://$hostPart:$port"
        }

    val detail: String
        get() = if (tlsPort != null) "${addresses.first()}, encrypted" else addresses.first()
}
