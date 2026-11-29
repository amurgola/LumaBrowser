package com.lumabyte.luma.mobile.host

import com.lumabyte.luma.mobile.tls.CertificateFingerprint

object TlsUpgrade {

    sealed class Plan {
        object Keep : Plan()

        data class Upgrade(val target: ServerAddress, val advertised: String?) : Plan()
    }

    fun plan(server: ServerAddress, tlsPort: Int?, advertisedFingerprint: String?): Plan {
        if (server.scheme != ServerAddress.HTTP || tlsPort == null || tlsPort !in 1..65535) return Plan.Keep
        return Plan.Upgrade(ServerAddress(ServerAddress.HTTPS, server.host, tlsPort), advertisedFingerprint?.takeIf { it.isNotBlank() })
    }

    fun matches(presentedFingerprint: String, advertised: String?): Boolean {
        if (advertised == null) return true
        val presented = CertificateFingerprint.normalize(presentedFingerprint) ?: return false
        return presented == CertificateFingerprint.normalize(advertised)
    }

    const val MISMATCH = "The certificate on the host's encrypted port does not match the one the host advertised. Someone may be intercepting the connection, so the app did not connect."

    fun unreachable(port: Int, reason: String?): String =
        "The host offers an encrypted connection on port $port, but it could not be reached (${reason ?: "no answer"}). Check the host's firewall and try again."
}
