# CodeSuggestionText

`core/text-editor/suggestion/CodeSuggestionText.js`

Turns a model's reply into code the editor can insert at the cursor. Code is not a sentence: indentation and line breaks are kept and a few lines are allowed, but reasoning and markdown fences go, as does code the model repeats from before the cursor or from after it. A line with code after the cursor only gets the rest of that line.

## Methods

- `CodeSuggestionText.NO_SUGGESTION` (`<none>`), `MAX_LINES` (8).
- `clean(reply, before, after)` -> the code to insert, or `''` (an empty reply or `<none>`): `unwrap`, `dropLeadingEcho`, `fitIndentation`, `limit`, `dropTrailingEcho`, in that order, trailing whitespace removed.
- `unwrap(reply)`: removes `<think>` reasoning and keeps only the code inside a markdown fence. Leading line breaks are kept (the code may start on a new line).
- `dropLeadingEcho(code, before)`: cuts a start that repeats the code before the cursor, from the start of one of its last 20 lines (the cursor's own line, or more) when at least 3 characters; otherwise a start that repeats the whole identifier the cursor is in ("fetch" after "fet") loses the part already typed.
- `fitIndentation(code, before)`: as many leading spaces go as the cursor already stands after.
- `limit(code, after)`: with code after the cursor on its line only the first line, else at most 8 lines and 1500 characters, cut at a line end.
- `dropTrailingEcho(code, after)`: cuts an end that repeats what follows the cursor (its closing characters on the cursor's line, or whole lines that match the next lines), only when that leaves the brackets and quotes no less balanced.
- `imbalance(code)`: how far the brackets and quotes are from closing what they open; 0 when balanced.
- `isFinished(reply, before, after)` -> true once the reply so far holds everything `clean` will keep: the marker, a closed fence, a second line where only the rest of the cursor's line is written, or more than 8 lines or 1500 characters. Never while the reply may still be repeating the code before the cursor (`mayStillEcho`: the reply so far is the start of that code from one of its last 20 lines) or is inside an open `<think>` block.
