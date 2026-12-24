package com.lumabyte.luma.completion

data class CodeAtCaret(val path: String, val language: String, val before: String, val after: String) {
    companion object {
        const val BEFORE_CHARACTERS = 8000
        const val AFTER_CHARACTERS = 3000

        fun cut(path: String, language: String, text: CharSequence, offset: Int): CodeAtCaret {
            val caret = offset.coerceIn(0, text.length)
            return CodeAtCaret(
                path = path,
                language = language.lowercase(),
                before = text.substring(maxOf(0, caret - BEFORE_CHARACTERS), caret),
                after = text.substring(caret, minOf(text.length, caret + AFTER_CHARACTERS)),
            )
        }
    }
}
