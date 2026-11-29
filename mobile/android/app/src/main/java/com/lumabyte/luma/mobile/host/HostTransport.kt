package com.lumabyte.luma.mobile.host

class HostTransport {

    data class Resolved(val server: ServerAddress, val pinnedFingerprint: String?, val encryptedByHost: Boolean, val info: HostApi.Info)

    fun resolve(typed: ServerAddress, userPinnedFingerprint: String?): Resolved {
        val info = HostApi(typed, HostConnections(userPinnedFingerprint)).info()
        return when (val plan = TlsUpgrade.plan(typed, info.tlsPort, info.tlsFingerprint)) {
            is TlsUpgrade.Plan.Keep -> Resolved(typed, userPinnedFingerprint, false, info)
            is TlsUpgrade.Plan.Upgrade -> upgrade(typed, info, plan)
        }
    }

    private fun upgrade(typed: ServerAddress, plainInfo: HostApi.Info, plan: TlsUpgrade.Plan.Upgrade): Resolved {
        val presented = capture(plan)
        if (!TlsUpgrade.matches(presented, plan.advertised)) throw HostError(TlsUpgrade.MISMATCH)
        val encrypted = HostApi(plan.target, HostConnections(presented))
        if (!encrypted.servesWebClient()) return Resolved(typed, null, false, plainInfo)
        return Resolved(plan.target, presented, true, encrypted.info())
    }

    private fun capture(plan: TlsUpgrade.Plan.Upgrade): String = try {
        HostConnections.captureCertificate(plan.target.resolve("/sharing/info")).first
    } catch (err: Exception) {
        throw HostError(TlsUpgrade.unreachable(plan.target.port, err.message))
    }
}
