package com.lumabyte.luma.wear.voice

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioDeviceInfo
import android.media.AudioFocusRequest
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioTrack
import kotlin.math.max
import kotlin.math.min

class PcmPlayer(context: Context) {

    private val audio = context.getSystemService(AudioManager::class.java)
    private val attributes = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ASSISTANT).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
    private val focusRequest = AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT).setAudioAttributes(attributes).build()
    private val lock = Any()
    private var track: AudioTrack? = null
    private var trackRate = 0
    private var framesWritten = 0L
    private var focused = false

    val hasOutput: Boolean
        get() = audio.getDevices(AudioManager.GET_DEVICES_OUTPUTS).any { it.type in OUTPUT_TYPES }

    fun write(pcm: ByteArray, sampleRate: Int, stillWanted: () -> Boolean): Boolean {
        var offset = 0
        while (offset < pcm.size) {
            val written = writeSlice(pcm, offset, sampleRate, stillWanted)
            if (written < 0) return false
            offset += written
        }
        return true
    }

    fun pause(durationMs: Int, stillWanted: () -> Boolean) {
        val sampleRate = synchronized(lock) { trackRate }
        if (sampleRate == 0) return
        write(ByteArray(sampleRate * durationMs / 1000 * BYTES_PER_FRAME), sampleRate, stillWanted)
    }

    fun drain(stillWanted: () -> Boolean) {
        val deadline = System.currentTimeMillis() + DRAIN_LIMIT_MS
        while (stillWanted() && System.currentTimeMillis() < deadline) {
            val unheard = synchronized(lock) { track?.let { framesWritten - it.playbackHeadPosition } ?: 0L }
            if (unheard <= 0) return
            Thread.sleep(DRAIN_POLL_MS)
        }
    }

    fun silence() {
        synchronized(lock) {
            val playing = track ?: return
            playing.pause()
            playing.flush()
            framesWritten = 0
        }
    }

    fun release() {
        synchronized(lock) {
            track?.release()
            track = null
            if (focused) audio.abandonAudioFocusRequest(focusRequest)
            focused = false
        }
    }

    private fun writeSlice(pcm: ByteArray, offset: Int, sampleRate: Int, stillWanted: () -> Boolean): Int = synchronized(lock) {
        if (!stillWanted()) return -1
        val playing = trackFor(sampleRate)
        if (playing.playState != AudioTrack.PLAYSTATE_PLAYING) playing.play()
        val sliceBytes = sampleRate * BYTES_PER_FRAME * SLICE_MS / 1000
        val written = playing.write(pcm, offset, min(sliceBytes, pcm.size - offset))
        if (written <= 0) return -1
        framesWritten += written / BYTES_PER_FRAME
        written
    }

    private fun trackFor(sampleRate: Int): AudioTrack {
        track?.takeIf { trackRate == sampleRate }?.let { return it }
        track?.release()
        val format = AudioFormat.Builder().setSampleRate(sampleRate).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build()
        val minimum = AudioTrack.getMinBufferSize(sampleRate, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_16BIT)
        val created = AudioTrack.Builder()
            .setAudioAttributes(attributes)
            .setAudioFormat(format)
            .setTransferMode(AudioTrack.MODE_STREAM)
            .setBufferSizeInBytes(max(minimum, sampleRate * BYTES_PER_FRAME * BUFFER_MS / 1000))
            .build()
        requestFocus()
        track = created
        trackRate = sampleRate
        framesWritten = 0
        return created
    }

    private fun requestFocus() {
        if (focused) return
        focused = audio.requestAudioFocus(focusRequest) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED
    }

    companion object {
        private const val BYTES_PER_FRAME = 2
        private const val SLICE_MS = 50
        private const val BUFFER_MS = 400
        private const val DRAIN_POLL_MS = 20L
        private const val DRAIN_LIMIT_MS = 15_000L
        private val OUTPUT_TYPES = setOf(
            AudioDeviceInfo.TYPE_BUILTIN_SPEAKER,
            AudioDeviceInfo.TYPE_BLUETOOTH_A2DP,
            AudioDeviceInfo.TYPE_BLE_HEADSET,
            AudioDeviceInfo.TYPE_BLE_SPEAKER,
            AudioDeviceInfo.TYPE_WIRED_HEADPHONES,
            AudioDeviceInfo.TYPE_WIRED_HEADSET,
            AudioDeviceInfo.TYPE_USB_HEADSET,
            AudioDeviceInfo.TYPE_HEARING_AID,
        )
    }
}
