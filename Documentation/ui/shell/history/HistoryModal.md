# HistoryModal

`ui/shell/history/HistoryModal.js`

The History view: searchable day-grouped list, row delete, Clear for last hour / today / all time, and Clear cache.

## How it is drawn

A [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup binds `#historyModal`
in `index.html`: the search box (`search`, typed text redraws the list after `SEARCH_DEBOUNCE_MS`), the range picker
(`range`), Clear history, Clear cache, the close button, the backdrop's mousedown and the list in `#historyList`. The
`rows` list mixes three row types drawn with `res-use-by="type"`: `historyRow:day` (the day heading),
`historyRow` (favicon from [FaviconTemplates](../favicons/FaviconTemplates.md), title, URL, time, delete) and
`historyRow:empty` ("No matching history." or "No browsing history yet."). A delete removes that visit's row only.
The modal's `hidden` is bound to the view's `open` (`res-attr` on `#historyModal`), and `#historyList` is the list's
container (`res-container`), so the rows are its own children. A favicon that fails to load goes through the
`iconFailed` handler from [FaviconTemplates](../favicons/FaviconTemplates.md).

## Methods

- `install()`, `isOpen()`, `open()`, `close()`, `toggle()`, `refresh()`, `render(search)`, `clearRange()`.
- `HistoryModal.rangeFor(mode, now)`.

## Globals

Reads `window.historyAPI`.
