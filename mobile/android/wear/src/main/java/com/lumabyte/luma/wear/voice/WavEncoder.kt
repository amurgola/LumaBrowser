package com.lumabyte.luma.wear.voice

import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.sqrt

object WavEncoder {

    const val HEADER_BYTES = 44
    private const val FULL_SCALE = 32768f
    private const val BYTES_PER_SAMPLE = 2

    fun rms(samples: ShortArray): Float {
        if (samples.isEmpty()) return 0f
        var sum = 0.0
        for (sample in samples) {
            val level = sample / FULL_SCALE
            sum += level * level
        }
        return sqrt(sum / samples.size).toFloat()
    }

    fun encode(frames: List<ShortArray>, sampleRate: Int): ByteArray {
        val dataBytes = frames.sumOf { it.size } * BYTES_PER_SAMPLE
        val buffer = ByteBuffer.allocate(HEADER_BYTES + dataBytes).order(ByteOrder.LITTLE_ENDIAN)
        writeHeader(buffer, dataBytes, sampleRate)
        for (frame in frames) for (sample in frame) buffer.putShort(sample)
        return buffer.array()
    }

    private fun writeHeader(buffer: ByteBuffer, dataBytes: Int, sampleRate: Int) {
        buffer.put("RIFF".toByteArray(Charsets.US_ASCII))
        buffer.putInt(36 + dataBytes)
        buffer.put("WAVE".toByteArray(Charsets.US_ASCII))
        buffer.put("fmt ".toByteArray(Charsets.US_ASCII))
        buffer.putInt(16)
        buffer.putShort(1)
        buffer.putShort(1)
        buffer.putInt(sampleRate)
        buffer.putInt(sampleRate * BYTES_PER_SAMPLE)
        buffer.putShort(BYTES_PER_SAMPLE.toShort())
        buffer.putShort(16)
        buffer.put("data".toByteArray(Charsets.US_ASCII))
        buffer.putInt(dataBytes)
    }
}
