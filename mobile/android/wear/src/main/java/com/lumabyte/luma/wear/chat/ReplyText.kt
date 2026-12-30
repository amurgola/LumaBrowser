package com.lumabyte.luma.wear.chat

class ReplyText {

    var text: String = ""
        private set

    fun accept(event: ChatStreamEvent) {
        when (event) {
            is ChatStreamEvent.Delta -> text += event.text
            is ChatStreamEvent.Rollback -> text = text.dropLast(event.chars)
            else -> Unit
        }
    }

    fun clear() {
        text = ""
    }
}
