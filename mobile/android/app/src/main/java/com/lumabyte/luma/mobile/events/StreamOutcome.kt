package com.lumabyte.luma.mobile.events

sealed class StreamOutcome {
    abstract val connectedMs: Long

    data class Dropped(override val connectedMs: Long, val reason: String) : StreamOutcome()

    data class Unreachable(val reason: String) : StreamOutcome() {
        override val connectedMs: Long = 0
    }

    object NotShared : StreamOutcome() {
        override val connectedMs: Long = 0
    }

    object CertificateRejected : StreamOutcome() {
        override val connectedMs: Long = 0
    }

    object SignedOut : StreamOutcome() {
        override val connectedMs: Long = 0
    }

    object Cancelled : StreamOutcome() {
        override val connectedMs: Long = 0
    }
}
