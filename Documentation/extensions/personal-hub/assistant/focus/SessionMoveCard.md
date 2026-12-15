# SessionMoveCard

`extensions/personal-hub/assistant/focus/SessionMoveCard.js`

The follow-up cards of `Move it...` on the end of a session (see [EndNoteCard](EndNoteCard.md)). Both are the stage's own cards (kind `EndNote`, producer `Focus`), so [StageService](StageService.md) shows them before every other boundary card, and a new session withdraws one left unanswered.

- `whereTo({ id, task, sessionId, columns, at })`: title `Where should it go?`, the task's title as its line, one action per board column the task is not in, in board order, labelled with the column's display name (`column:<key>`), then `Leave it where it is` (`skip`, so Escape picks it). Delivered at the boundary (silent): it is queued while the end note's answer is carried out, so it is the very next card. `links: { sessionId, taskId, ask: 'column' }`, `dedupeKey: end-note-move:<sessionId>`.
- `whichStatus({ id, task, sessionId, column, statuses, at })`: for a tracker task whose list has no status linked to the picked column. Title `Which status in <column>?`, the task's title and `Its tracker has more than one status that could mean this column.`, one action per status (`status:<status>`), then `Leave it where it is`. It can only be asked after the board has looked the statuses up (asynchronously), by which time the next boundary card is on screen, so it is delivered Now with the Ruling sound (the StageCard rule) to come on at once. `links: { sessionId, taskId, columnKey, ask: 'status' }`, `dedupeKey: end-note-status:<sessionId>`.

- `completedAs({ id, task, sessionId, statuses, current, at })`: the follow-up of `Completed` on a task from a tracker. Title `What status should it have now?`, the task's title as its line, one action per status of the task's list (`status:<status>`): the status the task has comes first, reads `<status> (as it is now)` and is the primary answer, so Enter leaves the task as it is; the others follow in the tracker's order. `Leave it where it is` is added only when the task's own status is not among them. Delivered Now with the Ruling sound, because it is asked after the tracker's statuses were looked up. `links.ask` is `taskStatus`.

## Methods

- `static whereTo(...)`, `static whichStatus(...)`, `static completedAs(...)` -> StageCard.
- `static isMoveCard(card)`: producer `Focus` with `links.ask` `column`, `status` or `taskStatus`.
- `static pickOf(card, actionId)` -> `{ columnKey, status }` for a move to a column (status null for a column answer), `{ status }` alone for a status picked for the task itself, or null for `Leave it where it is`.
