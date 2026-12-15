# AiActivityPanel

`ui/shell/activity/AiActivityPanel.js`

The AI Activity toolbar count and panel: LLM queue work plus background agent runs, renders coalesced per frame, timers tick only while open (a render a second).

Both are bound in index.html. The panel (`#aiActivityPanel`) is a ResonantJs view over its own markup: `open` (the `active` class), `total` (the badge), `groups` (the list, rows from [AiActivityRows](AiActivityRows.md), templates in [AiActivityTemplates](AiActivityTemplates.md); the empty line shows while it is empty) and the close button's `close` handler. The toolbar button (`#aiActivityToggle`) is a [BoundElement](../app/BoundElement.md): `total` (`has-active`, and `visible` on the count), `open` (`is-open`) and `countText` (the last non-zero count, kept while it fades out).

## Methods

- `new AiActivityPanel({ doc })`, `install()`, `render()`.

## Globals

Reads `window.llmQueueAPI`, `window.ipcBridge.on('core.dashboard.tasks.event')`.
