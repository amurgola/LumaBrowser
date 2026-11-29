package com.lumabyte.luma.mobile.events

class Backoff(
    private val initialMs: Long = 2_000,
    private val maxMs: Long = 300_000,
    private val factor: Double = 2.0,
    private val jitter: Double = 0.2,
    private val random: () -> Double = Math::random,
) {
    var attempts: Int = 0
        private set

    fun nextDelayMs(): Long {
        val base = (initialMs * Math.pow(factor, attempts.toDouble())).coerceAtMost(maxMs.toDouble())
        attempts += 1
        val spread = base * jitter * (random() * 2 - 1)
        return (base + spread).toLong().coerceIn(0, maxMs)
    }

    fun reset() {
        attempts = 0
    }
}
