# CodeSurfaceApi

`core/llm-server/preload/CodeSurfaceApi.js`

llmDiagAPI section `codeSurface`: what the Code surface asks of the browser
around it. It keeps an editor's key chords while the editor has the keyboard,
and runs the project's live preview in a real tab parked over a rect the
surface reserves.

A [PreloadSection](PreloadSection.md) merged into `window.llmDiagAPI` by
[LlmTabPreloadApi](LlmTabPreloadApi.md). The subscription returns its detach.

## Members

| Member | IPC |
|---|---|
| `codeSurface.setEditorKeys(on)` | send `tab-view:editor-keys` |
| `codeSurface.preview.open({ conversationId, path?, url? })` | invoke `core.codePreview.open` |
| `codeSurface.preview.reload()` | invoke `core.codePreview.reload` |
| `codeSurface.preview.close()` | invoke `core.codePreview.close` |
| `codeSurface.preview.toggleDevTools()` | invoke `core.codePreview.toggleDevTools` |
| `codeSurface.preview.rect(rect)` | send `code-preview:rect` |
| `codeSurface.preview.focus()` | send `code-preview:focus` |
| `codeSurface.preview.onEvent(cb)` | subscribe `code-preview:event` |

`rect` is in the page's CSS pixels; `visible: false` hides the tab's view
without ending the preview. `focus` switches to the preview's tab. Events are
`{ type: 'console', level, message, url, path, line }`, `{ type: 'navigating',
url }`, `{ type: 'page', url, title }`, `{ type: 'loading', loading }` and
`{ type: 'closed' }`
([PreviewPageEvents](../../code-preview/PreviewPageEvents.md),
[CodePreviewService](../../code-preview/CodePreviewService.md)). The rect and
focus channels belong to the Code surface's
[TabPreviewManager](../../browser/TabPreviewManager.md); the key chords to
[Accelerators](../../browser/Accelerators.md).
