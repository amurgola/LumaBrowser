# PlainTextRewrite

`core/text-editor/rewrite/PlainTextRewrite.js`

The plain text kind of the [rewrite tool](RewriteTool.md). The system prompt asks for three rewrites of only the passage marked `<selection>...</selection>` in the writer's text, each a drop-in replacement that keeps the meaning, language, voice, person, tense and roughly the length, while varying the wording, and never repeat text from before or after it. Every option also corrects spelling, grammar, punctuation and capitalisation (the model kept typos as "the writer's voice" until told otherwise). The editor's initiator, prompt and additional contexts follow, as in [PlainTextSuggestion](../suggestion/PlainTextSuggestion.md).

The editor contexts follow the tool's prompt through [ContextPrompt](../ContextPrompt.md).

## Methods

- `messages(context, selected, before, after)` -> `[system, user]`. The text on each side of the selection is cut to its nearest 2000 characters.
- The system prompt also asks to keep every @mention exactly as written, `@` included.
- `responseFormat()` -> a `json_schema` `{ options: [string] }` with exactly three items.
- `options(reply, selected, before, after)` -> the usable options, at most three. Reads the last `{...}` that parses ([ReplyJson](../ReplyJson.md), after [SuggestionText](../suggestion/SuggestionText.md)`.stripWrapping`, so reasoning or a fence around it does no harm); cuts any start of `after` the option ends with and any end of `before` it starts with ([EchoCut](../EchoCut.md), on word boundaries, at least 4 characters; the 2026-12-09 live probe on Qwen4 carried the next sentence into every option, which would have doubled it on replace); drops blanks, non-strings, stray selection tags, surrounding quotes, duplicates and options equal to the selection itself; gives each option the selection's own leading and trailing whitespace so it drops in without joining words.
- `TEMPERATURE` (0.8), `OPTION_COUNT` (3).

## Shared with selection actions (2026-12-23)

- `read(reply, selected, before, after)` -> `[{ text, note }]`: the usable options with the note the model gave each (at most 160 characters). An option in the reply is a string, or `{ text, note }` where a selection action asked for notes. `options` is its texts.
- `document(selected, before, after)`: the passage in its text, marked; public so [PlainTextActionRewrite](PlainTextActionRewrite.md) sends the same user message.
- `SELECTION_START`, `SELECTION_END`: the marks.
