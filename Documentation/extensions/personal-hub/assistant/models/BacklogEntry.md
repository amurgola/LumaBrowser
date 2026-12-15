# BacklogEntry

`extensions/personal-hub/assistant/models/BacklogEntry.js`

One task in the standing ranked backlog: its rank (0 is next), the score it was ranked by, its context and the one-line reason the next-task offer shows ("due tomorrow, a priority contact is waiting on it").

## Fields

- `taskId`: `requiredText()`
- `rank`: `number()`
- `score`: `number()`
- `contextId`: `optionalText()`
- `reason`: `text()`
