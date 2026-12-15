# FocusSession

`extensions/personal-hub/assistant/models/FocusSession.js`

One focus session: the task, or for off-board work no task and the title the user typed; when it started, the planned intervals, which one is running since when and when its time ran out; its state, when it ended and the optional end note.

## Fields

- `id`: `requiredText()`
- `taskId`: `optionalText()`
- `startedAt`: `time({ required: true })`
- `intervals`: `listOf(FocusInterval)`
- `intervalIndex`: `number(0)`
- `intervalStartedAt`: `time()`
- `state`: `oneOf(FocusSessionState, 'Working')`
- `endedAt`: `time()`
- `endNote`: `text()`
- `title`: `text()`. Added by C: off-board work, what the user typed ('' when the session is on a board task).
- `intervalEndedAt`: `time()`. Added by C: when the running interval's planned time ran out and its cue played (null while it runs). The state does not change then.
