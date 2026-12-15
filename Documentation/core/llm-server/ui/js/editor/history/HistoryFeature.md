# HistoryFeature

`core/llm-server/ui/js/editor/history/HistoryFeature.js`

The history feature of a [TextEditor](../TextEditor.md) (`ID` `history`): every change to the text, typed or made by a tool, lands in the editor's [TextHistory](TextHistory.md), tagged with what made it. The clock in the rail opens the timeline ([HistoryPanel](HistoryPanel.md)), which previews and restores any earlier version, and other features ask it for the earlier wordings of one passage. An [EditorFeature](../EditorFeature.md).

The history starts from what the editor's `onHistory` listener gave in an earlier session (`options.history`, used only when its text is the starting text). Each recorded change is passed to `onHistory(stored)`. A restore goes in through `editor.replace` as a `restore` change; the preview is drawn by the surface's `showPreview`.

## Methods

- `HistoryFeature.ID`.
- `attach(editor)`, `onChange(text, change)`, `onKey(event)` (Escape steps back through the panel), `onOutsidePress()`, `dismiss()`.
- `areaVersions(start, end)`: [TextHistory](TextHistory.md)`.areaVersions`.
