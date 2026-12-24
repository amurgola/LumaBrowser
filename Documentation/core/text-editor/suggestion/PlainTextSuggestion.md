# PlainTextSuggestion

`core/text-editor/suggestion/PlainTextSuggestion.js`

The plain text kind of the suggestion tool: the chat messages that ask a model to finish the sentence at the cursor.

The editor contexts follow the tool's prompt through [ContextPrompt](../ContextPrompt.md).

## Methods

- `PlainTextSuggestion.messages(context, before, after)` -> `[system, ...examples, user]`. The system message is the editor rules plus the initiator, the owner's prompt and each additional context. The user message is the text with `<cursor>` marking the cursor; the start is cut to the last 6000 characters and the text after the cursor to 1000.
- `PlainTextSuggestion.clean(reply, before)` -> the insertable text: [SuggestionText](SuggestionText.md)`.clean`.
- `PlainTextSuggestion.startsNextSentence(before)`: see below.
- `PlainTextSuggestion.isFinished(reply, before)`: [SuggestionText](SuggestionText.md)`.isFinished`, for the tool's early stop.
- `PlainTextSuggestion.TEMPERATURE`: 0.3. `MAX_TOKENS`: 96.

When the sentence is already complete, or there is nothing sensible to add, the model is asked to reply with exactly
`<none>` ([SuggestionText](SuggestionText.md)`.NO_SUGGESTION`) and never to comment on the text or the instructions:
told to "reply with nothing", models said so in words, and that sentence showed as the suggestion.

The model is asked to begin by repeating the last word before the cursor (finishing it if it is partial). Models leave out the space before a new word, so their own leading space cannot be trusted; the echo tells [SuggestionText](SuggestionText.md) exactly where the new text starts. Measured 2026-12-09 on Qwen4-35B-A3B (Basalt): about 130 ms a suggestion, six of six sample sentences joined correctly (`node tmp/text-editor-probe/probe.js http://127.0.0.1:<port>` reruns the probe against any OpenAI-compatible server).

Four worked examples go between the rules and the writer's text, as earlier user and assistant turns in the same format: a new word, a half typed word, text after the cursor, and a finished sentence answered by `<none>`. Told the rules alone, Qwen3.8-27B repeated the text and stopped for about 4 of 10 sentences (2026-12-23); with the examples 46 of 48 got a suggestion. The examples are the same on every call, so a local server keeps them in its prompt cache.

## The next sentence (2026-12-23)

`startsNextSentence(before)` is true when the text before the cursor ends in a finished sentence and at least one space. `messages` then uses rules and examples of its own: the reply is the one sentence the writer would most naturally write next, in their voice, never an answer to a question they asked, and `<none>` when the text reads as finished (a sign-off follows the cursor). There is no word to repeat, so no echo is asked for. `clean` drops a reply that opens a list item (the model copied a list that follows the cursor). Measured on Qwen3.8-27B (`node tmp/text-editor-probe/next.js http://127.0.0.1:8080 2`): 15 of 20 sample places got a sentence, about 170 ms each; the five without were a sign-off (right), a list after the cursor, and one mid-line place the editor never asks about.
