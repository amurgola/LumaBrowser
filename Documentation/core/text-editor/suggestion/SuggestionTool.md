# SuggestionTool

`core/text-editor/suggestion/SuggestionTool.js`

The editor's `suggestion` tool. It picks the kind of suggestion from the editor's `contextType` ([PlainTextSuggestion](PlainTextSuggestion.md) for `text`, [CodeSuggestion](CodeSuggestion.md) for `code`; story and more later), asks the editor's model, and cleans the reply with that kind's `clean` ([SuggestionText](SuggestionText.md) for text, [CodeSuggestionText](CodeSuggestionText.md) for code).

## Methods

- `constructor({ chat })`: the chat surface ([EditorChat](../EditorChat.md)`.complete`).
- `run({ context, before, after, signal })` -> `{ suggestion }` or `{ error, aborted }`. Calls `chat.complete` with the context's model (or the app default), reasoning off (`noThink`), the kind's temperature, a 20 s timeout, the AbortSignal, `stopWhen` (the kind's `isFinished` over the reply so far), `maxTokens` (the kind's `MAX_TOKENS`), and trace `callType: 'editor-suggestion'`.
- `SuggestionTool.kindFor(contextType)`.

The model is stopped as soon as the kind has read all it will use (the sentence ended, the lines are full), and a local model's reply is capped, so a model that writes on costs no waiting.

## A kind may decline (2026-12-24)

A kind with `asksAt(before, after)` is asked first; where it says no, `run` returns `{ suggestion: '' }` and the model
is not called. Only the code kind has one ([CodeSuggestion](CodeSuggestion.md)).
