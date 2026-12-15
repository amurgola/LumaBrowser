# HistoryPanel

`core/llm-server/ui/js/editor/history/HistoryPanel.js`

The editor's history in place, with no page to go to; [HistoryFeature](HistoryFeature.md) builds it. A clock button in the rail (under the star) shows once there is a change and opens a timeline popover at the editor's top right: Now, then every change newest first (title, when, and a snippet of what it removed, struck through, and inserted), then Where it started. The clock and the timeline are each a [ResonantView](../../resonant/ResonantView.md) mounted on the element `BUTTON` and `MARKUP` build (the editor's own instance skips them): the clock's `available` decides `hidden`; the timeline's `open`, `picking` (the foot with Restore shows while a past point is picked) and `rows` (template `ROW`, drawn in `.pe-history-list` with `res-container`; the picked row's `picked` flag gives `.is-picked`). A refresh keeps the row elements.

Picking a row shows the whole text as it was right after that change over the editor (the surface's `showPreview`: the `.pe-preview` layer, laid out like the editor's text, the live text hidden under it), with what has changed since marked (`.pe-changed`; a place where text was added later is a thin `.pe-changed-gap` mark). **Restore this version** puts it back through the editor's undoable replace as a `restore` change and closes the timeline; **Back to now**, Escape (once to leave the preview, again to close) or a press outside the editor return.

## Methods

- `constructor({ panel, button }, history, { restore(text), preview(segments | null), now() })`: `panel` and `button` are built from `MARKUP` and `BUTTON`; `preview` shows `[{ text, className? }]` in place of the text, or the text again for `null`.
- `open()`, `close()`, `isOpen()`, `isPreviewing()`, `back()` (Escape's step back; true when it did something), `refresh()` (after the history changed).
- `HistoryPanel.BUTTON`, `MARKUP`, `ROW`.
