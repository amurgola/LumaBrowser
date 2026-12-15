# SuggestionTool

`core/text-editor/suggestion/SuggestionTool.js`

The editor's `suggestion` tool. It picks the kind of suggestion from the editor's `contextType` ([PlainTextSuggestion](PlainTextSuggestion.md) for `text`, [CodeSuggestion](CodeSuggestion.md) for `code`; story and more later), asks the editor's model, and cleans the reply with that kind's `clean` ([SuggestionText](SuggestionText.md) for text, [CodeSuggestionText](CodeSuggestionText.md) for code).

## Methods

- `constructor({ chat })`: the chat surface ([EditorChat](../EditorChat.md)`.complete`).
- `run({ context, before, after, signal })` -> `{ suggestion }` or `{ error, aborted }`. Calls `chat.complete` with the context's model (or the app default), reasoning off (`noThink`), the kind's temperature, a 20 s timeout, the AbortSignal, and trace `callType: 'editor-suggestion'`.
- `SuggestionTool.kindFor(contextType)`.

Side completions have no output length cap; the reply is cut to one sentence afterwards, and a keystroke aborts a long one.
