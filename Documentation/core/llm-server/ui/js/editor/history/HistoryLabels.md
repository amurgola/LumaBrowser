# HistoryLabels

`core/llm-server/ui/js/editor/history/HistoryLabels.js`

How a [TextHistory](TextHistory.md) entry reads to the writer, shared by the timeline ([HistoryPanel](HistoryPanel.md)) and the Earlier versions cards ([SelectionActions](../selection/SelectionActions.md)).

## Methods

- `title(entry)`: typing is "Typed", "Deleted", "Edited", "Pasted", "Dropped text", "Undo" or "Redo"; a tool change is its label (the star's title, "Rewrite this", "Mentioned @Ramp") or "Accepted a suggestion", "The star", "Restored an earlier version", "Restored an earlier passage", "Mentioned", "Wrote from an @ prompt" (the change's own label is "Wrote from @..."), "Text replaced".
- `snippet(entry)` -> `{ removed, inserted, more }`: the first hunk, each side on one line of at most 60 characters, and how many other places changed.
- `when(at, now?)`: "just now" (under 45 s), "12 min ago", a time today, or "Dec 8, 14:05".
