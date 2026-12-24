# SuggestionOffer

`core/llm-server/ui/js/editor/suggestion/SuggestionOffer.js`

A suggestion as it was asked for: the text on each side of the cursor at that moment and, once the model has answered, what it suggested there. [SuggestionFeature](SuggestionFeature.md) keeps one for the request on its way and one for the suggestion it shows, so the faint text shrinks as the writer types along it instead of being asked for again.

## Methods

- `new SuggestionOffer(at, suggestion = '')`: `at` is `{ before, after }`.
- `answeredWith(suggestion)` -> the same place with the model's answer.
- `typedSince(text, cursor)` -> what the writer typed at the cursor since (`''` when nothing), or `null` when the text changed any other way (an edit elsewhere, a deletion past where it was asked) or the cursor is not right after what was typed.
- `remainderAt(text, cursor)` -> the part of the suggestion still to come: all of it when nothing was typed, less when its first characters were typed (the match is exact, capitals included), `''` when something else was written or its end was reached.
- `SuggestionOffer.nextWord(remainder)` -> the first word of what is left, with the spaces before it and the punctuation that closes it (`' to buy milk.'` gives `' to'`, `' milk.'` gives `' milk.'`); in code a run of signs counts as a word (`'.push(item);'` gives `'.'`).
