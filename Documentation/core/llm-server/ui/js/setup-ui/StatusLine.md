# StatusLine

`core/llm-server/ui/js/setup-ui/StatusLine.js`

Sets an inline status's state and text on the view entry the status is drawn from. Every Setup action that reports next to its button uses it.

## Methods

- `StatusLine.on(target)` returns `(tone, text) => void` writing `target.statusLineTone` and `target.statusText`: the same report for a view's live entry (the host fixes, the driver panel).

## Globals

None.
