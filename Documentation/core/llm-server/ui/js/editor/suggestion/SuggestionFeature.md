# SuggestionFeature

`core/llm-server/ui/js/editor/suggestion/SuggestionFeature.js`

The suggestion feature of a [TextEditor](../TextEditor.md) (`ID` `suggestion`): once the writer pauses, the editor's model suggests how to finish the sentence, or the next sentence after a finished one and a space (or, in a code editor, the code at the cursor), shown as faint text at the cursor through the surface's ghost layer. Tab or Right accepts it, Ctrl+Right (Cmd+Right on a Mac) its next word; Escape, a press, a blur or an edit that goes another way dismisses it. Typing the characters it shows keeps what is left of it. An [EditorFeature](../EditorFeature.md).

The pause is ResonantJs's debounced callback on the editor's `draft` variable (`IDLE_MS`, 500).

## Behaviour

- After the pause it asks the `suggestion` tool with `{ before, after }` when the trigger for the editor's context type allows the cursor: [CodeSuggestionTrigger](CodeSuggestionTrigger.md) for `code`, [SuggestionTrigger](SuggestionTrigger.md) for every other type. It asks only when the surface has focus, no input method is composing, no feature is busy or holds the cursor (the @ menu), and the editor offers the tool.
- Each request and each shown suggestion is a [SuggestionOffer](SuggestionOffer.md): the text on each side of the cursor when it was asked for, and the answer.
- Typing along: an edit that only adds the suggestion's next characters at the cursor (or takes some of them back with Backspace) shows what is left of it, and the pause after it asks for nothing. Any other edit drops it.
- An answer still on its way is kept while the writer only types at the cursor; when it comes, it shows less what was typed of it. One that no longer fits is not shown; it is asked for again at once when a pause already came and found it on its way, otherwise the next pause asks. An edit anywhere else aborts the call.
- A call that fails, by throwing or by answering `{ error }` (no model configured, a timeout), reports `failed` with the reason; one the writer aborted by typing on does not.
- Tab or Right (no modifier) accepts the suggestion while it sits at the cursor; it goes in through `editor.replace` with the change `{ source: 'suggestion' }`, so Ctrl+Z undoes it. Tab without a suggestion keeps its normal job.
- Ctrl+Right, or Cmd+Right (nothing else held), accepts the next word of the suggestion ([SuggestionOffer](SuggestionOffer.md)`.nextWord`) the same way; the rest stays showing, by the same path as typing along.
- Escape dismisses a shown suggestion or a call still running. Any other key but a modifier hides the faint text; an edit that follows the suggestion shows it again in the same turn, so nothing flickers.

## Methods

- `SuggestionFeature.ID`, `TOOL` (`'suggestion'`), `IDLE_MS`, `ACCEPT_KEYS`, `ACCEPT_WORD_KEY`.
- `attach(editor)`, `detach()`, `onInput()`, `onPress()`, `onBlur()`, `onContext()`, `onKey(event)`, `dismiss()`.
- `suggest()`: asks for a suggestion at the cursor now.
