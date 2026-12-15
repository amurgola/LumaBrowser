# SignalReport

`extensions/personal-hub/assistant/models/SignalReport.js`

What a check, scheduled task or monitor injects through the reporting entry point: the registered reporter, the source kind, the context and the system it speaks for, the severity it claims, a title, the evidence (error text, counts, links), when it was observed and received, and the inbound item made from it.

## Fields

- `id`: `requiredText()`
- `reporterId`: `requiredText()`
- `sourceKind`: `oneOf(SourceKind, 'ScheduledTask')`
- `contextId`: `optionalText()`
- `system`: `text()`
- `severityClaim`: `oneOf(Severity, 'SuspectedOutage')`
- `title`: `text()`
- `evidence`: `listOf(Evidence)`
- `observedAt`: `time({ required: true })`
- `receivedAt`: `time()`
- `itemId`: `optionalText()`
- `lastReceivedAt`: `time()`. when it, or the last repeat folded into it, arrived (addition, I)
- `repeats`: `number(0)`. how many later reports were folded into this one as repeats (addition, I)
