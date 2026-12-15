# SignalReporter

`extensions/personal-hub/assistant/models/SignalReporter.js`

A registered caller of the reporting entry point: its name, the source kind, context and system it reports for, the hash of its token (the token itself is shown once and never stored), when it was created and last seen, and when it was revoked.

## Fields

- `id`: `requiredText()`
- `name`: `requiredText()`
- `sourceKind`: `oneOf(SourceKind, 'ScheduledTask')`
- `contextId`: `optionalText()`
- `system`: `text()`
- `tokenHash`: `text()`
- `createdAt`: `time()`
- `lastSeenAt`: `time()`
- `revokedAt`: `time()`
