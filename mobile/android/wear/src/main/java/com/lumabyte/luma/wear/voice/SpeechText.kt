package com.lumabyte.luma.wear.voice

object SpeechText {

    const val MIN_CHUNK_CHARS = 24

    class Split(val chunks: List<String>, val rest: String)

    private val TABLE_ROW = Regex("^\\s*\\|.*\\|\\s*$", RegexOption.MULTILINE)
    private val INLINE_CODE = Regex("`([^`]*)`")
    private val EMPHASIS = Regex("\\*\\*?|__|~~")
    private val HEADING = Regex("^#+\\s*", RegexOption.MULTILINE)
    private val BULLET = Regex("^\\s*[-*+]\\s+", RegexOption.MULTILINE)
    private val LINK = Regex("\\[([^\\]]+)]\\([^)]*\\)")
    private val URL_SCHEME = Regex("https?://(www\\.)?", RegexOption.IGNORE_CASE)
    private val SINGLE_QUOTES = Regex("[\\u2018\\u2019\\u02BC]")
    private val DOUBLE_QUOTES = Regex("[\\u201C\\u201D]")
    private val LONG_DASHES = Regex("[\\u2013\\u2014]")
    private val ELLIPSIS = Regex("\\u2026")
    private val SYMBOLS = Regex("[\\u2190-\\u27BF\\u2B00-\\u2BFF\\uFE0F\\x{1F000}-\\x{1FBFF}]")
    private val WHITESPACE = Regex("\\s+")
    private val SENTENCE_END = Regex("[.!?]+[\\s\"')\\]]*\\s+|\\n\\n+")
    private val THINK_CLOSED = Regex("<think>[\\s\\S]*?</think>", RegexOption.IGNORE_CASE)
    private val THINK_OPEN = Regex("<think>[\\s\\S]*$", RegexOption.IGNORE_CASE)
    private val TOOL_CALL = Regex("<tool_call>[\\s\\S]*?</tool_call>", RegexOption.IGNORE_CASE)
    private val FENCED = Regex("```[\\s\\S]*?(?:```|$)")
    private val BLANK_LINES = Regex("\\n{2,}")

    fun clean(text: String): String = text
        .replace(TABLE_ROW, "")
        .replace(INLINE_CODE, "$1")
        .replace(EMPHASIS, "")
        .replace(HEADING, "")
        .replace(BULLET, "")
        .replace(LINK, "$1")
        .replace(URL_SCHEME, "")
        .replace(SINGLE_QUOTES, "'")
        .replace(DOUBLE_QUOTES, "\"")
        .replace(LONG_DASHES, ", ")
        .replace(ELLIPSIS, "...")
        .replace(SYMBOLS, " ")
        .replace(WHITESPACE, " ")
        .trim()

    fun splitSentences(text: String): Split {
        val chunks = mutableListOf<String>()
        var consumed = 0
        for (match in SENTENCE_END.findAll(text)) {
            val end = match.range.last + 1
            val candidate = text.substring(consumed, end)
            if (candidate.trim().length < MIN_CHUNK_CHARS) continue
            val spoken = clean(candidate)
            if (spoken.isNotEmpty()) chunks.add(spoken)
            consumed = end
        }
        return Split(chunks, text.substring(consumed))
    }

    fun readable(text: String): String = text
        .replace(THINK_CLOSED, "")
        .replace(THINK_OPEN, "")
        .replace(TOOL_CALL, "")
        .replace(FENCED, "\n")
        .lines()
        .joinToString("\n") { clean(it) }
        .replace(BLANK_LINES, "\n\n")
        .trim()
}
