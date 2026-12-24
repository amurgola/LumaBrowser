# ReadmeLiterals

`core/llm-server/ui/js/models/ReadmeLiterals.js`

The first pass of the README renderer: vaults everything whose text must be taken literally, so no later pass can read markup into it, and drops HTML comments.

## Methods

- `new ReadmeLiterals(vault).vault(text)` returns the text with tokens in place of fenced code (backtick and tilde fences, also inside quotes and list items; an unclosed fence runs to the end), `<pre>`, `<code>`/`<kbd>`/`<tt>`/`<samp>`, code spans and backslash escapes. A backslash at the end of a line becomes a line break.

Because code and escapes are gone first, a `|` inside a code span or written `\|` does not cut a table cell.

## Globals

None.
