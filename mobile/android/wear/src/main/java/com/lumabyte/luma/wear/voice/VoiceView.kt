package com.lumabyte.luma.wear.voice

data class VoiceView(
    val phase: VoicePhase = VoicePhase.CONNECTING,
    val heard: String = "",
    val reply: String = "",
    val notice: String = "",
)
