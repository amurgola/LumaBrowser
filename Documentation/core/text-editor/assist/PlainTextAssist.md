# PlainTextAssist

`core/text-editor/assist/PlainTextAssist.js`

The plain text kind of the [assist tool](AssistTool.md). The system prompt carries the owner's instruction (`The instruction:` + the assist prompt) and asks for only the resulting text, which replaces the writer's text entirely: no markup, preamble, wrapping quotes, signature or separator lines, or notes; never repeat the instruction; do what it asks even when the text already reads well ("a reply identical to the text is wrong"); keep names, numbers and facts exactly; for an empty text, write what the instruction asks for from nothing. The editor contexts follow through [ContextPrompt](../ContextPrompt.md). The user message is the text alone (`(empty)` when empty).

Why (2026-12-09, user report "no change" on 12 clicks): with the instruction and the text together in the user message and a "keep it, correct it" prompt, Qwen4 handed clean text back word for word (5 of 6 runs), once echoed the whole `Instruction: ... Text: ...` message, and added a `--` signature line after a letter. After the change: 18 of 18 real rewrites.

## Methods

- `messages(context, text)` -> `[system, user]`.
- `text(reply)` -> the new text: reasoning, a code fence and wrapping quotes taken off by [SuggestionText](../suggestion/SuggestionText.md)`.stripWrapping`, a trailing line of only dashes, rules or stars (a `--` signature separator) dropped, trimmed, at most 60000 characters; `''` when nothing is left.
- `problem(result, original, context)` -> why the reply cannot replace the text, or `''`: the text handed back unchanged (whitespace aside; an empty original may come back as anything), or the assist prompt repeated in it.
- `TEMPERATURE` (0.7).
