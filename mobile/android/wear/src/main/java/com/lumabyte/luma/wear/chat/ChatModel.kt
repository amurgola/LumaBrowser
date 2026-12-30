package com.lumabyte.luma.wear.chat

data class ChatModel(val ref: String, val current: Boolean) {

    companion object {
        fun pick(models: List<ChatModel>, conversationModel: String?): String? =
            models.firstOrNull { it.ref == conversationModel }?.ref
                ?: models.firstOrNull { it.current }?.ref
                ?: models.firstOrNull()?.ref
    }
}
