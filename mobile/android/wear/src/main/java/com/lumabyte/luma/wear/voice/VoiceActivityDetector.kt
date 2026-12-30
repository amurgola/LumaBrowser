package com.lumabyte.luma.wear.voice

import kotlin.math.ceil
import kotlin.math.max

class VoiceActivityDetector(private val silenceMs: Long = DEFAULT_SILENCE_MS) {

    enum class Event { START, END }

    class Utterance(val frames: MutableList<ShortArray>, val startedAtMs: Long)

    var capture: Utterance? = null
        private set

    private var noiseFloor = INITIAL_NOISE_FLOOR
    private var speechRun = 0
    private val recentVoiced = ArrayDeque<Boolean>()
    private var silenceStartMs = 0L
    private val preRoll = ArrayDeque<ShortArray>()

    fun reset() {
        noiseFloor = INITIAL_NOISE_FLOOR
        speechRun = 0
        recentVoiced.clear()
        silenceStartMs = 0L
        preRoll.clear()
        capture = null
    }

    fun process(frame: ShortArray, nowMs: Long, speaking: Boolean = false, lastAudioStartMs: Long = 0L): Event? {
        val rms = WavEncoder.rms(frame)
        if (capture == null) noiseFloor = noiseFloor * 0.995f + rms * 0.005f
        var threshold = max(MIN_THRESHOLD, noiseFloor * NOISE_MULTIPLIER)
        if (speaking) {
            threshold *= BARGE_IN_FACTOR
            if (nowMs - lastAudioStartMs < SPEAK_DUCK_MS) return null
        }
        return if (capture != null) continueCapture(frame, rms, threshold, nowMs) else listen(frame, rms, threshold, nowMs, speaking)
    }

    fun takeUtterance(): Utterance? {
        val utterance = capture
        capture = null
        speechRun = 0
        recentVoiced.clear()
        return utterance
    }

    private fun listen(frame: ShortArray, rms: Float, threshold: Float, nowMs: Long, speaking: Boolean): Event? {
        preRoll.addLast(frame)
        while (preRoll.size > PRE_ROLL_FRAMES) preRoll.removeFirst()
        val voiced = rms > threshold
        speechRun = if (voiced) speechRun + 1 else 0
        val started = if (speaking) bargeIn(voiced) else speechRun >= START_FRAMES
        if (!speaking) recentVoiced.clear()
        if (!started) return null
        capture = Utterance(preRoll.toMutableList(), nowMs)
        silenceStartMs = 0L
        return Event.START
    }

    private fun bargeIn(voiced: Boolean): Boolean {
        recentVoiced.addLast(voiced)
        while (recentVoiced.size > BARGE_IN_WINDOW) recentVoiced.removeFirst()
        return recentVoiced.count { it } >= BARGE_IN_FRAMES
    }

    private fun continueCapture(frame: ShortArray, rms: Float, threshold: Float, nowMs: Long): Event? {
        val utterance = capture ?: return null
        utterance.frames.add(frame)
        if (rms < threshold * SILENCE_FACTOR) {
            if (silenceStartMs == 0L) silenceStartMs = nowMs
            else if (nowMs - silenceStartMs >= silenceMs) return Event.END
        } else {
            silenceStartMs = 0L
        }
        return if (nowMs - utterance.startedAtMs > MAX_UTTERANCE_MS) Event.END else null
    }

    companion object {
        const val FRAME_SAMPLES = 2048
        const val SAMPLE_RATE = 16000
        const val DEFAULT_SILENCE_MS = 800L
        const val PRE_ROLL_MS = 1000
        const val MAX_UTTERANCE_MS = 30_000L
        const val INITIAL_NOISE_FLOOR = 0.006f
        const val MIN_THRESHOLD = 0.012f
        const val NOISE_MULTIPLIER = 3f
        const val SILENCE_FACTOR = 0.7f
        const val START_FRAMES = 2
        const val BARGE_IN_FRAMES = 3
        const val BARGE_IN_WINDOW = 5
        const val BARGE_IN_FACTOR = 2.0f
        const val SPEAK_DUCK_MS = 350L

        private val PRE_ROLL_FRAMES = ceil(PRE_ROLL_MS / 1000.0 * SAMPLE_RATE / FRAME_SAMPLES).toInt()
    }
}
