package com.lumabyte.luma.wear.voice

class SpeechStreamChunker {

    private var heldTicks = ""
    private var prose = ""
    private var inFence = false

    fun reset() {
        heldTicks = ""
        prose = ""
        inFence = false
    }

    fun push(text: String): List<String> {
        prose += stripFences(holdTrailingTicks(heldTicks + text))
        val split = SpeechText.splitSentences(prose)
        prose = split.rest
        return split.chunks
    }

    fun flush(): List<String> {
        prose += stripFences(heldTicks)
        val split = SpeechText.splitSentences(prose)
        val chunks = split.chunks.toMutableList()
        val tail = if (split.rest.isNotBlank()) SpeechText.clean(split.rest) else ""
        if (tail.isNotEmpty()) chunks.add(tail)
        reset()
        return chunks
    }

    private fun holdTrailingTicks(text: String): String {
        heldTicks = TRAILING_TICKS.find(text)?.groupValues?.get(1).orEmpty()
        return text.substring(0, text.length - heldTicks.length)
    }

    private fun stripFences(text: String): String {
        val out = StringBuilder()
        var rest = text
        var at = rest.indexOf(FENCE)
        while (at != -1) {
            if (!inFence) out.append(rest, 0, at)
            inFence = !inFence
            rest = rest.substring(at + FENCE.length)
            at = rest.indexOf(FENCE)
        }
        if (!inFence) out.append(rest)
        return out.toString()
    }

    companion object {
        private const val FENCE = "```"
        private val TRAILING_TICKS = Regex("(?:^|[^`])(`{1,2})$")
    }
}
