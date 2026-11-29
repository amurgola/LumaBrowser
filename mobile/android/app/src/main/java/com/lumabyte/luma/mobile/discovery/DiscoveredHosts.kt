package com.lumabyte.luma.mobile.discovery

class DiscoveredHosts(private val onThisLink: (String) -> Boolean = { false }) {

    private val byService = LinkedHashMap<String, ServiceRecord>()

    fun found(record: ServiceRecord): Boolean {
        if (record.addresses.isEmpty() || record.port !in 1..65535) return false
        byService[record.serviceName] = record
        return true
    }

    fun lost(serviceName: String): Boolean = byService.remove(serviceName) != null

    fun clear() {
        byService.clear()
    }

    fun rows(): List<DiscoveredHost> =
        byService.values.groupBy { keyOf(it) }.map { (key, records) -> merge(key, records) }.sortedBy { it.name.lowercase() }

    private fun merge(key: String, records: List<ServiceRecord>): DiscoveredHost {
        val first = records.first()
        val addresses = records.flatMap { it.addresses }.distinct().sortedWith(addressOrder)
        val tlsPort = records.firstNotNullOfOrNull { it.txt["tlsPort"]?.toIntOrNull()?.takeIf { port -> port in 1..65535 } }
        return DiscoveredHost(key, displayName(first.serviceName), addresses, first.port, tlsPort)
    }

    private val addressOrder = compareBy<String>({ if (onThisLink(it)) 0 else 1 }, { rank(it) }, { it })

    private fun keyOf(record: ServiceRecord): String = record.txt["id"]?.takeIf { it.isNotBlank() } ?: displayName(record.serviceName)

    companion object {
        fun displayName(serviceName: String): String = serviceName.replace(Regex(" \\(\\d+\\)$"), "").trim().ifEmpty { "LumaBrowser" }

        private fun rank(address: String): Int {
            if (address.contains(':')) return if (address.lowercase().startsWith("fe80")) 4 else 3
            val octets = address.split('.').mapNotNull { it.toIntOrNull() }
            if (octets.size != 4) return 2
            val (a, b) = octets
            val homeLan = a == 10 || (a == 172 && b in 16..31) || (a == 192 && b == 168)
            return if (homeLan) 0 else 1
        }
    }
}
