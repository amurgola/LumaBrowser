package com.lumabyte.luma.wear.voice

object HeardText {

    private val ANNOTATIONS = Regex("\\[[^\\]]*]|\\([^)]*\\)")
    private val WHITESPACE = Regex("\\s+")
    private const val MIN_WORDS = 2

    fun isSpeech(text: String): Boolean {
        val words = text.replace(ANNOTATIONS, "").trim()
        return words.isNotEmpty() && words.split(WHITESPACE).size >= MIN_WORDS
    }
}
