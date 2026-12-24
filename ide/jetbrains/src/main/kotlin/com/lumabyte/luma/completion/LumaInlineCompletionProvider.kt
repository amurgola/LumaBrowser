package com.lumabyte.luma.completion

import com.intellij.codeInsight.inline.completion.InlineCompletionEvent
import com.intellij.codeInsight.inline.completion.InlineCompletionProvider
import com.intellij.codeInsight.inline.completion.InlineCompletionProviderID
import com.intellij.codeInsight.inline.completion.InlineCompletionRequest
import com.intellij.codeInsight.inline.completion.elements.InlineCompletionGrayTextElement
import com.intellij.codeInsight.inline.completion.suggestion.InlineCompletionSingleSuggestion
import com.intellij.codeInsight.inline.completion.suggestion.InlineCompletionSuggestion
import com.intellij.openapi.application.readAction
import com.intellij.openapi.editor.Editor
import com.intellij.openapi.project.Project
import com.lumabyte.luma.bridge.LumaSession
import com.lumabyte.luma.settings.LumaSettings
import kotlinx.coroutines.delay

class LumaInlineCompletionProvider : InlineCompletionProvider {
    override val id = InlineCompletionProviderID("com.lumabyte.luma.completion")

    override fun isEnabled(event: InlineCompletionEvent): Boolean {
        if (!LumaSettings.instance.state.suggestCode) return false
        val project = editorOf(event)?.project ?: return false
        return mayAsk(LumaSession.of(project))
    }

    override suspend fun getSuggestion(request: InlineCompletionRequest): InlineCompletionSuggestion {
        val project = request.editor.project ?: return InlineCompletionSuggestion.Empty
        delay(PAUSE_MS)
        val suggestion = LumaSession.of(project).suggestCode(codeAt(project, request)) ?: return InlineCompletionSuggestion.Empty
        return InlineCompletionSingleSuggestion.build { emit(InlineCompletionGrayTextElement(suggestion)) }
    }

    private fun editorOf(event: InlineCompletionEvent): Editor? = when (event) {
        is InlineCompletionEvent.DocumentChange -> event.editor
        is InlineCompletionEvent.DirectCall -> event.editor
        else -> null
    }

    private fun mayAsk(session: LumaSession): Boolean {
        if (session.status == LumaSession.Status.OFFLINE) session.connect(startIfNeeded = false)
        return session.canAsk
    }

    private suspend fun codeAt(project: Project, request: InlineCompletionRequest): CodeAtCaret = readAction {
        val file = request.file.virtualFile
        CodeAtCaret.cut(
            path = if (file == null) request.file.name else LumaSession.of(project).fileSync.relative(file),
            language = request.file.language.id,
            text = request.document.immutableCharSequence,
            offset = request.endOffset,
        )
    }

    private companion object {
        const val PAUSE_MS = 350L
    }
}
