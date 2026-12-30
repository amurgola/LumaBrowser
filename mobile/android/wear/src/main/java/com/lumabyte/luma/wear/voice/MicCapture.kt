package com.lumabyte.luma.wear.voice

import android.annotation.SuppressLint
import android.media.AudioFormat
import android.media.AudioRecord
import android.media.MediaRecorder
import kotlin.concurrent.thread
import kotlin.math.max

class MicCapture : Microphone {

    @Volatile private var recorder: AudioRecord? = null

    @SuppressLint("MissingPermission")
    override fun start(onFrame: (ShortArray) -> Unit) {
        stop()
        val opened = try {
            AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, VoiceActivityDetector.SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, bufferBytes())
        } catch (err: Exception) {
            throw MicrophoneUnavailable(VoiceSession.NO_MICROPHONE)
        }
        if (opened.state != AudioRecord.STATE_INITIALIZED) {
            opened.release()
            throw MicrophoneUnavailable(VoiceSession.NO_MICROPHONE)
        }
        opened.startRecording()
        recorder = opened
        thread(name = "luma-microphone", isDaemon = true) { read(opened, onFrame) }
    }

    override fun stop() {
        val open = recorder ?: return
        recorder = null
        try {
            open.stop()
        } catch (_: IllegalStateException) {
        }
    }

    private fun read(open: AudioRecord, onFrame: (ShortArray) -> Unit) {
        try {
            while (recorder === open) {
                val frame = ShortArray(VoiceActivityDetector.FRAME_SAMPLES)
                if (!fill(open, frame)) break
                onFrame(frame)
            }
        } finally {
            open.release()
        }
    }

    private fun fill(open: AudioRecord, frame: ShortArray): Boolean {
        var filled = 0
        while (filled < frame.size) {
            val read = open.read(frame, filled, frame.size - filled)
            if (read <= 0) return false
            filled += read
        }
        return true
    }

    private fun bufferBytes(): Int {
        val minimum = AudioRecord.getMinBufferSize(VoiceActivityDetector.SAMPLE_RATE, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT)
        return max(minimum, VoiceActivityDetector.FRAME_SAMPLES * BYTES_PER_SAMPLE * BUFFERED_FRAMES)
    }

    companion object {
        private const val BYTES_PER_SAMPLE = 2
        private const val BUFFERED_FRAMES = 4
    }
}
