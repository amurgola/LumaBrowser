package com.lumabyte.luma.wear.host

data class VoiceReadiness(val shared: Boolean, val recognitionReady: Boolean, val speechReady: Boolean) {

    val ready: Boolean
        get() = shared && recognitionReady && speechReady
}
