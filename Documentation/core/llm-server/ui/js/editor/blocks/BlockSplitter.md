# BlockSplitter

`core/llm-server/ui/js/editor/blocks/BlockSplitter.js`

Cuts Markdown text into its top-level blocks and joins them back losslessly: every character is in a block's `text` or in the `separator` after it, so `join(split(text)) === text` for any text (checked on random Markdown in the tests).

What counts as a block: a paragraph (lines with no blank line between them), a heading (one line), a rule (one line), a list (list lines, plus the lines after them that start no other block), a quote (likewise), a table (lines starting with `|`), and a fenced code block (from its fence to the matching closing fence, blank lines and all; an open fence takes the rest of the text). Blank lines end any block outside a fence. Blank lines before the first block belong to its text, the ones after the last to its separator; a text with no block is one paragraph holding all of it. A list after a blank line is a new block, so a loose list is several blocks.

## Methods

- `split(text)` -> `[{ kind, text, separator }]`, at least one. `kind` is one of `KINDS`: paragraph, heading, list, quote, code, table, rule.
- `join(blocks)` -> the text.
- `hasBlankBreak(blocks)`: a separator holds a blank line (the text was more than one block, or ends on a blank line).
- `isBlank(text)`, `kindOf(line)`, `isClosedFence(text)`.
