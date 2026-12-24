# SuggestionTrigger

`core/llm-server/ui/js/editor/suggestion/SuggestionTrigger.js`

Whether the editor should ask for a suggestion at the cursor. [SuggestionFeature](SuggestionFeature.md) asks it.

## Methods

- `SuggestionTrigger.at(text, selectionStart, selectionEnd)` -> `{ before, after }` or `null`. Null for a selection, fewer than 3 characters of text, a cursor on an empty line, text after the cursor on its line (finishing a sentence only works where the line ends), or a sentence that ends right at the cursor (`.`, `!` or `?`, perhaps with a closing quote or bracket): the writer may be done, and asked to finish a finished sentence, models rewrote it or said in words that there was nothing to add. With a space typed after the sentence end the cursor is allowed again (2026-12-23): the writer is going on, and [PlainTextSuggestion](../../../../../text-editor/suggestion/PlainTextSuggestion.md) asks for the next sentence instead.
- `lineStartedBefore(before)`, `lineEndsAt(after)`.
