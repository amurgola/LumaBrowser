# GroupRouterHint

`core/llm-server/ui/js/setup-ui/defaults/GroupRouterHint.js`

The "Tool router" row's caption: downloading, starting, ready with its last latency, or failed.

## Methods

- `describe(status)` -> `{ text, delay }`: downloading (polls every 1 s), preparing, ready with the last latency, the first line of an error, or starting (polls every 1.5 s); nothing while off. `firstLine(text)`.

## Globals

None.

## Changes (2026-12-13, ResonantJs view)

`paint(hint, status)` and `#groupRouterHint` are gone; [DefaultsCard](DefaultsCard.md) writes the words on the Tool router row (`row.hint`) and keeps them across a redraw.
