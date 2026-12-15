# BlockFlow

`core/llm-server/ui/js/editor/blocks/BlockFlow.js`

The [EditorFeature](../EditorFeature.md) a [BlockDocument](BlockDocument.md) adds last to each block's editor, so the block reads as one part of a longer document. The field grows with its text (`rows = 1`, then its `scrollHeight` after each change and on window resize, with the editor element's height held while it measures so the page does not jump). Keys with no modifier and no selection: Up on the first line and Down on the last ([CaretLines](CaretLines.md)) move into the block above or below at the same column; Left at the start and Right at the end move to the end or start of the neighbour; Backspace at the start joins the block to the one before; Escape leaves the block. Because it is last, a menu at the cursor (the @ menu, the notes `[[` menu) or a shown suggestion (Right accepts it) keeps its keys. A key that does not move (Up in the first block) keeps its normal job.

## Methods

- `constructor(document)`: `{ move(step, place) -> bool, joinBack() -> bool, leave(), edited(), changed(text) }`; `place(surface)` -> the caret's index in the block moved to.
- `fit()`.
- `ID` (`blocks.flow`).
