# RangeMap

`core/llm-server/ui/js/editor/history/RangeMap.js`

Carries a range of a text across one recorded change ([TextDiff](TextDiff.md) hunks), back to the text before it or forward to the text after it, and rebuilds the old text. A range touching a hunk grows to cover the whole hunk, so what is carried is always the full wording that change replaced.

## Methods

- `RangeMap.back(hunks, start, end)` -> `[start, end]` in the old text.
- `RangeMap.forward(hunks, start, end)` -> `[start, end]` in the new text.
- `RangeMap.undo(hunks, text)` -> the old text from the new one.

Hunks are walked right to left, so the ones still to come keep their positions: a start inside a hunk moves to its start, an end inside it to its end, and a position past it moves by its change in length.
