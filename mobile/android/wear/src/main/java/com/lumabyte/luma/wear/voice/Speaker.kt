package com.lumabyte.luma.wear.voice

interface Speaker {

    var onAudioStart: (() -> Unit)?
    var onIdle: (() -> Unit)?

    val busy: Boolean

    fun say(sentence: String)

    fun stop()
}
