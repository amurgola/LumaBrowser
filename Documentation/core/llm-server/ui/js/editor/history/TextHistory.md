# TextHistory

`core/llm-server/ui/js/editor/history/TextHistory.js`

Everything that happened to an editor's text, as a list of changes that keep only their word-level hunks ([TextDiff](TextDiff.md)). Any earlier version of the whole text, or of one passage, is rebuilt backwards from the current text with [RangeMap](RangeMap.md). The record is append-only: restoring is a new change, so nothing is ever lost.

## Recording

- Typing is gathered into bursts: a burst grows while the edits stay near where it was (within a character of what it changed) without a pause over 4 s. Undo, redo, paste and drop are their own entries. Typing deleted again within its burst leaves no entry.
- Each change with a source (`suggestion`, `rewrite`, `assist`, `restore`, `restoreArea`, `replace`) is its own entry and ends the burst.
- At most 300 entries and 400,000 stored characters; the oldest go first.

## Methods

- `TextHistory.restore(stored, text, now?)`: from what `toJSON` gave, but only if its `text` is this text (otherwise a fresh history).
- `observe(newText, { source?, label?, inputType? })` -> true when an entry was added or grew.
- `entries()`: `{ id, source, label, inputType, at, hunks }`, newest last. `text`: the current text.
- `textBefore(index)`: the whole text before entry `index` (`entries().length` is now).
- `areaVersions(start, end)` -> up to 5 earlier wordings of that passage, newest first, each different from the one after it and from now: `{ entry, text, start, end }`, where `entry` is the change that came after that wording and `start`/`end` is the stretch of the current text it would replace (the selection, grown where a change there covered more).
- `toJSON()` -> `{ format: 1, text, entries }`.
