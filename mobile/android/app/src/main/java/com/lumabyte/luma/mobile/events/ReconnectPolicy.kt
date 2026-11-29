package com.lumabyte.luma.mobile.events

class ReconnectPolicy(private val backoff: Backoff = Backoff()) {

    sealed class Decision {
        data class RetryIn(val delayMs: Long, val status: String) : Decision()
        data class Stop(val status: String) : Decision()
    }

    fun after(outcome: StreamOutcome): Decision {
        if (outcome.connectedMs >= STABLE_MS) backoff.reset()
        return when (outcome) {
            is StreamOutcome.SignedOut -> Decision.Stop(SIGNED_OUT)
            is StreamOutcome.NotShared -> Decision.Stop(NOT_SHARED)
            is StreamOutcome.CertificateRejected -> Decision.Stop(CERTIFICATE_CHANGED)
            is StreamOutcome.Cancelled -> Decision.RetryIn(backoff.nextDelayMs(), WAITING)
            is StreamOutcome.Dropped, is StreamOutcome.Unreachable -> Decision.RetryIn(backoff.nextDelayMs(), RECONNECTING)
        }
    }

    fun networkReturned() {
        backoff.reset()
    }

    fun connected() {
        backoff.reset()
    }

    companion object {
        const val STABLE_MS = 60_000L
        const val SIGNED_OUT = "Signed out by the host. Open the app to sign in again."
        const val NOT_SHARED = "The host does not share notifications with this device."
        const val CERTIFICATE_CHANGED = "The host's certificate changed, so notifications stopped. Open the app."
        const val RECONNECTING = "Reconnecting"
        const val WAITING = "Waiting for a network"
    }
}
