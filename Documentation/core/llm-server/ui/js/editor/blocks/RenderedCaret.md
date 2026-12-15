# RenderedCaret

`core/llm-server/ui/js/editor/blocks/RenderedCaret.js`

Where a press on a rendered block falls in its Markdown, so the block opens with the caret by the word pressed. The browser says which rendered character was pressed (`caretPositionFromPoint`, or `caretRangeFromPoint` in Chromium); the rendered text up to it is walked through the Markdown, skipping characters the syntax hides (a `#`, the stars round bold words, a link's brackets), and the last rendered word, at its occurrence nearest the walk that starts a word, pins the place down. A guess, good to a character or two in ordinary writing.

## Methods

- `textBefore(element, x, y)` -> the rendered text before the point, or null when the browser cannot tell (jsdom) or the point is not in the block; the block then opens with the caret at its end.
- `rawIndex(markdown, shown)` -> the index in markdown just after the shown text.
