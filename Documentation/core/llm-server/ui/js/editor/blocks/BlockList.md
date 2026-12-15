# BlockList

`core/llm-server/ui/js/editor/blocks/BlockList.js`

The blocks of one [BlockDocument](BlockDocument.md) as data: `{ id, kind, text, separator }`, the ids lasting while a block is on screen (a re-cut block keeps its id for its first part). Every edit keeps the joined text exactly what the writer typed, except that a blank block that is left goes away with its blank lines.

## Methods

- `constructor(text)`; `text` (joined), `length`, `blocks`, `indexOf(id)`, `byId(id)`.
- `textBefore(id)`, `textAfter(id)` (the block's separator and everything after it): the document caches these while a block is open, so the whole text is `before + editor text + after`.
- `setText(id, text)`.
- `settle(id)` -> the ids now in its place: re-cuts a left block with [BlockSplitter](BlockSplitter.md) (the last part takes the old separator); blank lines typed at its start move to the gap before it; a blank block that is not the only one is dropped, the block before it taking its separator (so leaving a block you added puts the text back as it was).
- `breakAt(id, caret)` -> `{ id, caret }` or null: when a blank line was typed in the block, cuts it into its parts and says where the caret is now; a caret left on a blank line gets a new empty block cut into that separator.
- `joinWithPrevious(id)` -> `{ id, caret }` or null for the first block: Backspace at a block's start takes back the last character of the separator before it, as in plain text (paragraphs one blank line apart become one block with a line break; a heading and the line under it run together). A blank block just goes, the caret at the end of the block before.
- `appendEmpty()` -> the id of a new empty block after the last one, with a blank line before it (the last block itself when it is blank).
