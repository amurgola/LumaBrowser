# PollingHint

`core/llm-server/ui/js/setup-ui/defaults/PollingHint.js`

Base class of the live caption hints of the Setup switch rows (RAM pin, tool router, helper model): fetch a status, hand its words to the row that shows them, poll again while it is still on its way.

## Methods

- `new PollingHint(ctx)`.
- `refresh(write)`: stops any pending poll; with no `write` (the card draws no such row) it stops there. Otherwise it fetches the status, calls `write(text, action)` with the words and the button the status offers (`{ label, title }` or null) and polls again after the delay `describe` gives.
- Subclasses implement `_available()`, `_fetch()` and `describe(status)` -> `{ text, delay, action? }` (delay 0 stops), and may override `_onStatus(status)`; an unimplemented hook throws "<Class> must implement <hook>()".

## Globals

None: the words go to the row through `write`.

## Changes (2026-12-13, ResonantJs view)

`paint(hint, status)` (which wrote a span found by id) became `describe(status)`, and the hint id constructor argument is gone: the cards put the words on the row entry (`row.hint`), and the view draws them.
