package com.lumabyte.luma.mobile.discovery

class LocalSubnets(links: List<Pair<String, Int>>) {

    private val subnets: List<Pair<Int, Int>> = links.mapNotNull { (address, prefix) ->
        val bits = bitsOf(address)
        if (bits == null || prefix !in 1..32) null else Pair(bits and maskOf(prefix), prefix)
    }

    fun contains(address: String): Boolean {
        val bits = bitsOf(address) ?: return false
        return subnets.any { (network, prefix) -> (bits and maskOf(prefix)) == network }
    }

    private fun maskOf(prefix: Int): Int = if (prefix == 32) -1 else (-1 shl (32 - prefix))

    private fun bitsOf(address: String): Int? {
        val octets = address.split('.').map { it.toIntOrNull() }
        if (octets.size != 4 || octets.any { it == null || it !in 0..255 }) return null
        return octets.fold(0) { bits, octet -> (bits shl 8) or octet!! }
    }
}
