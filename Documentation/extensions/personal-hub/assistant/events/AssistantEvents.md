# AssistantEvents

`extensions/personal-hub/assistant/events/AssistantEvents.js`

The assistant's event names and the payload keys each one must carry. Every payload value that is a model is sent as its toJSON() plain object, so a subscriber in another workstream (or the renderer) never needs the class. The first eighteen are the spec's; the rest are what the contract additions need. The bus refuses an unknown name and a payload missing a required key. TaskCompleted { task } was added by workstream G (with the coordinator's approval): the task store emits it once when a task is done, from `complete` or from `noticeDone` (a move into the done column on the board or by a tracker sync); correlation resolves the task's incident and the work log records it.

## Methods

- `static has(name)`
- `static missingKeys(name, payload)`: The required keys missing from payload (empty when complete); throws for an unknown name.
