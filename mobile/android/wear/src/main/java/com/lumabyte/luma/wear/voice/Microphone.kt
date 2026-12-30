package com.lumabyte.luma.wear.voice

interface Microphone {

    fun start(onFrame: (ShortArray) -> Unit)

    fun stop()
}
