package com.lumabyte.luma.mobile.web

class PageCover(
    private val setCovered: (Boolean) -> Unit,
    private val schedule: (Long, () -> Unit) -> Unit,
) {
    private var generation = 0

    var covered = false
        private set

    fun cover() {
        val mine = ++generation
        covered = true
        setCovered(true)
        schedule(LIMIT_MS) { if (generation == mine) reveal() }
    }

    fun onPageReady() = reveal()

    fun onPageShown(chatPage: Boolean, signalsReady: Boolean) {
        if (!chatPage || !signalsReady) reveal()
    }

    fun onLoadFailed() = reveal()

    private fun reveal() {
        if (!covered) return
        covered = false
        setCovered(false)
    }

    companion object {
        const val LIMIT_MS = 10_000L
    }
}
