package com.lumabyte.luma.mobile.web

import java.security.SecureRandom
import java.util.concurrent.ConcurrentHashMap

class DownloadTickets(
    private val now: () -> Long = System::currentTimeMillis,
    private val random: SecureRandom = SecureRandom(),
) {
    private val issued = ConcurrentHashMap<String, Long>()

    fun issue(): String {
        dropExpired()
        val bytes = ByteArray(TICKET_BYTES)
        random.nextBytes(bytes)
        val ticket = bytes.joinToString("") { "%02x".format(it.toInt() and 0xff) }
        issued[ticket] = now()
        return ticket
    }

    fun consume(ticket: String?): Boolean {
        if (ticket.isNullOrEmpty()) return false
        val issuedAt = issued.remove(ticket) ?: return false
        return now() - issuedAt <= LIFETIME_MS
    }

    private fun dropExpired() {
        val cutoff = now() - LIFETIME_MS
        issued.entries.removeIf { it.value < cutoff }
    }

    companion object {
        const val LIFETIME_MS = 5 * 60_000L
        private const val TICKET_BYTES = 32
    }
}
