# SessionEndAnswer

`extensions/personal-hub/assistant/focus/SessionEndAnswer.js`

Carries out the answer to the end of a session on a board task. [AnswerFlow](../AnswerFlow.md) routes every resolved card of producer `Focus` here; a session with no board task, a withdrawn card and any other card are left alone (the work log reads the note and makes the off-board offer, unchanged).

The end note ([EndNoteCard](EndNoteCard.md)):

1. The typed note, when there is one, goes on the task first through [AssistantTaskStore](../worklog/AssistantTaskStore.md)`.addNote`: on a task from a tracker it is posted there as a comment, like any message the user writes on the task (the user asked for this on 2026-12-11); on a local task it is a Hub note shown in the task detail as a session note. Posting is not waited for, and a note that cannot be kept never stops what the user chose for the task (`onError` hears it). The work log writes the same note as the session's one `SessionNote` entry from the event, as before.
2. Then, by the answer:
   - `finish` (Finish for now), `input` (Enter in the box) or Escape: nothing else. The task stays in its column and in the queue; the next-task offer at this boundary leaves it out, as before.
   - `complete`: a local task goes to the board's done column through `AssistantTaskStore.complete(taskId)`, as a drag; TaskCompleted is logged (`TaskDone`) and withdraws a live next-task offer of that task (FocusFlow). A task from a tracker is first asked which status it should have now: `AssistantTaskStore.statusesOf(taskId)` reads its list's statuses and [SessionMoveCard](SessionMoveCard.md)`.completedAs` asks "What status should it have now?" with the status it has first and under Enter, so the default changes nothing. The picked status goes through `AssistantTaskStore.setStatus`, and a status that lands the task in the done column counts as completed. A tracker that offers no statuses right now (or cannot be asked) falls back to `complete`.
   - `handOff`: `DelegationService.requestHandOff({ taskId })`; the hand-off prompt (who should take this) is delivered Now, so it comes on at once. The hand-off is logged by its own event (`Delegated`) once it is made.
   - `remindTomorrow` (Remind me tomorrow): [TomorrowReminder](../pulse/TomorrowReminder.md)`.remind(taskId, { comment: note, commentKept: true })` parks the task until the start of the next working day. The note is the reason it comes back with, and since step 1 already put it on the task the reminder adds no second comment. With no note the reason is the stock "You asked to be reminded". TaskParked withdraws a live next-task offer of that task (FocusFlow).
   - `move`: enqueues [SessionMoveCard](SessionMoveCard.md)`.whereTo` with the board's columns (`AssistantTaskStore.listColumns`), synchronously while the answer is carried out, so it is the next card on screen.

The move card:

- A column: `AssistantTaskStore.moveTo(taskId, columnKey)`, as a drag would; a move into the done column counts as completed (TaskCompleted once, logged `TaskDone`). A move to another column has no work-log entry of its own (there is no such kind).
- `needsStatus` from the board (a tracker task whose list has no status linked to that column) with statuses to pick from: one more card, `SessionMoveCard.whichStatus`; its answer moves the task with that status (`moveTo(taskId, columnKey, { status })`). It is asked once: an answer that still needs a status, or a board that offers none, leaves the task where it is.
- `Leave it where it is`: nothing.

## Methods

- `new SessionEndAnswer({ tasks, stage, delegations, reminder, now })`: `tasks` AssistantTaskStore, `stage` StageService, `delegations` DelegationService, `reminder` TomorrowReminder.
- `handleCard({ card, actionId, input, withdrawn })` -> what the answer did (the completed task, the hand-off step, the queued card, the move outcome) or null.

Built by [AssistantServices](../AssistantServices.md) (with the work log).
