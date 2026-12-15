# Incident

`extensions/personal-hub/assistant/models/Incident.js`

One problem many signals may be about (P11): the context and system, its state, how severe it is now, when it was first and last seen, the items attached, the single task it maps to and a running summary.

## Fields

- `id`: `requiredText()`
- `contextId`: `optionalText()`
- `affectedSystem`: `text()`
- `state`: `oneOf(IncidentState, 'Suspected')`
- `severity`: `optionalOneOf(Severity)`. the assessed severity right now
- `firstSeenAt`: `time({ required: true })`
- `lastSeenAt`: `time({ required: true })`
- `itemIds`: `listOf()`
- `taskId`: `optionalText()`
- `summary`: `text()`
- `resolvedAt`: `time()`
