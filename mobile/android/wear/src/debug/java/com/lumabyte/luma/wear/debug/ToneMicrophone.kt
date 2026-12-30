package com.lumabyte.luma.wear.debug

import com.lumabyte.luma.wear.voice.Microphone
import com.lumabyte.luma.wear.voice.VoiceActivityDetector
import kotlin.concurrent.thread
import kotlin.math.PI
import kotlin.math.sin

class ToneMicrophone(private val quietMs: Long = 4_000L, private val toneMs: Long = 1_500L) : Microphone {

    @Volatile private var running = false

    override fun start(onFrame: (ShortArray) -> Unit) {
        running = true
        thread(name = "luma-tone-microphone", isDaemon = true) {
            var elapsedMs = 0L
            while (running) {
                val loud = elapsedMs % (quietMs + toneMs) >= quietMs
                onFrame(frame(loud))
                Thread.sleep(FRAME_MS)
                elapsedMs += FRAME_MS
            }
        }
    }

    override fun stop() {
        running = false
    }

    private fun frame(loud: Boolean): ShortArray = ShortArray(VoiceActivityDetector.FRAME_SAMPLES) { index ->
        if (loud) (sin(2 * PI * TONE_HZ * index / VoiceActivityDetector.SAMPLE_RATE) * AMPLITUDE).toInt().toShort() else 0
    }

    companion object {
        private const val FRAME_MS = VoiceActivityDetector.FRAME_SAMPLES * 1000L / VoiceActivityDetector.SAMPLE_RATE
        private const val TONE_HZ = 440.0
        private const val AMPLITUDE = 8000.0
    }
}
