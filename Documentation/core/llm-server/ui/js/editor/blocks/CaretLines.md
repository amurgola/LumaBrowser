# CaretLines

`core/llm-server/ui/js/editor/blocks/CaretLines.js`

The lines a block's text shows, for [BlockFlow](BlockFlow.md)'s Up and Down: whether a place is on the first or last line, its column, and the place on a target block's first or last line for a column. A line is a stretch between line breaks cut again where the text wraps; the wrapping comes from the surface's `pointAt` (a binary search for where the top changes inside a text line), so a long wrapped paragraph moves line by line before the caret leaves it. Without layout (jsdom) every top is 0 and the text lines alone decide. The column is in characters, not pixels.

## Methods

- `onFirstLine(surface, index)`, `onLastLine(surface, index)`.
- `column(surface, index)`.
- `onFirstLineAt(surface, column)`, `onLastLineAt(surface, column)` -> an index, clamped to the line's end.
