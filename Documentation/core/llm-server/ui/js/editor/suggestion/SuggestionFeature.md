# SuggestionFeature

`core/llm-server/ui/js/editor/suggestion/SuggestionFeature.js`

The suggestion feature of a [TextEditor](../TextEditor.md) (`ID` `suggestion`): once the writer pauses, the editor's model suggests how to finish the sentence (or, in a code editor, the code at the cursor), shown as faint text at the cursor through the surface's ghost layer. Tab or Right accepts it; Escape, a press, a blur or any other edit dismisses it. An [EditorFeature](../EditorFeature.md).

The pause is ResonantJs's debounced callback on the editor's `draft` variable (`IDLE_MS`, 500).

## Behaviour

- After the pause it asks the `suggestion` tool with `{ before, after }` when the trigger for the editor's context type allows the cursor: [CodeSuggestionTrigger](CodeSuggestionTrigger.md) for `code`, [SuggestionTrigger](SuggestionTrigger.md) for every other type. It asks only when the surface has focus, no input method is composing, no feature is busy or holds the cursor (the @ menu), and the editor offers the tool.
- A late answer shows only if the text and cursor are exactly as they were when it was asked. A call that fails, by throwing or by answering `{ error }` (no model configured, a timeout), reports `failed` with the reason; one the writer aborted by typing on does not.
- Tab or Right (no modifier) accepts the suggestion while it sits at the cursor; it goes in through `editor.replace` with the change `{ source: 'suggestion' }`, so Ctrl+Z undoes it. Tab without a suggestion keeps its normal job.
- Escape dismisses a shown suggestion or a call still running. Any other key but a modifier hides the faint text.

## Methods

- `SuggestionFeature.ID`, `TOOL` (`'suggestion'`), `IDLE_MS`, `ACCEPT_KEYS`.
- `attach(editor)`, `detach()`, `onInput()`, `onPress()`, `onBlur()`, `onContext()`, `onKey(event)`, `dismiss()`.
- `suggest()`: asks for a suggestion at the cursor now.
