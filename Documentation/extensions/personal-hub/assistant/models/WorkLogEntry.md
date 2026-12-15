# WorkLogEntry

`extensions/personal-hub/assistant/models/WorkLogEntry.js`

One entry of the assistant's work log (the spec's TimelineEvent, renamed so it does not collide with the Hub's person and context timeline): when, what kind, the context and task, a one-line summary and the ids it refers to (itemId, sessionId, delegationId, incidentId, replyId, digestId).

## Fields

- `id`: `requiredText()`
- `at`: `time({ required: true })`
- `kind`: `oneOf(WorkLogKind)`
- `contextId`: `optionalText()`
- `taskId`: `optionalText()`
- `summary`: `text()`
- `refs`: `object()`
