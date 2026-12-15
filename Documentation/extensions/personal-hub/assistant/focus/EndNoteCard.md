# EndNoteCard

`extensions/personal-hub/assistant/focus/EndNoteCard.js`

The stage's own card: after a session ends or is skipped, one quiet invitation to say what got done. It is a normal StageCard (kind `EndNote`, producer `Focus`) with a text input, so the generic card view draws it and one keystroke moves on. The note feeds the work log, and for a session on a board task also the task.

- Off-board work (the session has no task id), unchanged: title `What got done?`, one line `A line is enough. It goes into your work log.`, a text input with no label and the placeholder `Optional. Escape skips it.`, the action `skip` (`Skip`). The typed note answers with `actionId: 'input'`.
- A session on a board task: title `What got done?`, the task's title as its one line (left out when unknown), the placeholder `Optional. Kept on the task and in the work log.`, and the answers in order `finish` (`Finish for now`, the primary: the task stays where it is and in the queue), `complete` (`Completed`), `handOff` (`Hand it off`), `move` (`Move it...`), `remindTomorrow` (`Remind me tomorrow`, or the day by name, as `remindLabel` says; it is the fifth answer so the keys 1 to 4 keep their meaning). Each carries whatever was typed in the note box ([CardView](../../ui/focus/CardView.md) sends it); Enter in the box answers `input` with the note (read as Finish for now) and Escape answers `finish` with no note. [SessionEndAnswer](SessionEndAnswer.md) acts on them.
- Both: delivered at the boundary (silent), `links: { sessionId, taskId, title }` (`title`: what an off-board session was on, with `taskId` null, so G's off-board offer can suggest it; `''` for a board task), `dedupeKey: end-note:<sessionId>`.

## Methods

- `static build({ id, session, taskTitle = '', notePosted = false, remindLabel = 'Remind me tomorrow', at })` -> StageCard. `remindLabel`: what the reminder is called today ([TomorrowReminder](../pulse/TomorrowReminder.md)`.labelAt`), given by [StageService](StageService.md).
- `static isEndNote(card)`: kind `EndNote` and producer `Focus` (also true of the follow-up cards of [SessionMoveCard](SessionMoveCard.md), which carry no note).
- `static noteFrom(actionId, input)`: the trimmed text of an `input` answer or of an answer about the task (`NOTE_ANSWERS`), else `''` (Skip, Escape, and every other answer carry none).

Used by [StageService](StageService.md), [SessionEndAnswer](SessionEndAnswer.md) and the work log's [WorkLogEventReader](../worklog/WorkLogEventReader.md).

## Where the note goes

`build({ ..., notePosted })`: on a task from a tracker the note is posted there as a comment (see [SessionEndAnswer](SessionEndAnswer.md)), so the box's placeholder says `Optional. Posted on the task as a comment.` before anything is typed; on a local task it stays `Optional. Kept on the task and in the work log.`
