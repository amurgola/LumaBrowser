package com.lumabyte.luma.wear.chat

data class ConversationSummary(val id: String, val title: String, val modelRef: String?, val updatedAtMs: Long, val canContinue: Boolean)
