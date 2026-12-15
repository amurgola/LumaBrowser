# SuggestionTrigger

`core/llm-server/ui/js/editor/suggestion/SuggestionTrigger.js`

Whether the editor should ask for a suggestion at the cursor. [SuggestionFeature](SuggestionFeature.md) asks it.

## Methods

- `SuggestionTrigger.at(text, selectionStart, selectionEnd)` -> `{ before, after }` or `null`. Null for a selection, fewer than 3 characters of text, a cursor on an empty line, text after the cursor on its line (finishing a sentence only works where the line ends), or a sentence that already ends before the cursor (`.`, `!` or `?`, perhaps with a closing quote or bracket and spaces). Asked about a finished sentence, models rewrote it or said in words that there was nothing to add.
- `lineStartedBefore(before)`, `lineEndsAt(after)`.
