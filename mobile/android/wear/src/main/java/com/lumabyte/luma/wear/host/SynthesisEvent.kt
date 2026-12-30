package com.lumabyte.luma.wear.host

sealed interface SynthesisEvent {
    class Audio(val sampleRate: Int, val pcm: ByteArray) : SynthesisEvent
    data object Done : SynthesisEvent
    class Failed(val message: String) : SynthesisEvent
}
