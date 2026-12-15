# PlainTextSuggestion

`core/text-editor/suggestion/PlainTextSuggestion.js`

The plain text kind of the suggestion tool: the chat messages that ask a model to finish the sentence at the cursor.

The editor contexts follow the tool's prompt through [ContextPrompt](../ContextPrompt.md).

## Methods

- `PlainTextSuggestion.messages(context, before, after)` -> `[system, user]`. The system message is the editor rules plus the initiator, the owner's prompt and each additional context. The user message is the text with `<cursor>` marking the cursor; the start is cut to the last 6000 characters and the text after the cursor to 1000.
- `PlainTextSuggestion.clean(reply, before)` -> the insertable text: [SuggestionText](SuggestionText.md)`.clean`.
- `PlainTextSuggestion.TEMPERATURE`: 0.3.

When the sentence is already complete, or there is nothing sensible to add, the model is asked to reply with exactly
`<none>` ([SuggestionText](SuggestionText.md)`.NO_SUGGESTION`) and never to comment on the text or the instructions:
told to "reply with nothing", models said so in words, and that sentence showed as the suggestion.

The model is asked to begin by repeating the last word before the cursor (finishing it if it is partial). Models leave out the space before a new word, so their own leading space cannot be trusted; the echo tells [SuggestionText](SuggestionText.md) exactly where the new text starts. Measured 2026-12-09 on Qwen4-35B-A3B (Basalt): about 130 ms a suggestion, six of six sample sentences joined correctly (`node tmp/text-editor-probe/probe.js http://127.0.0.1:<port>` reruns the probe against any OpenAI-compatible server).
