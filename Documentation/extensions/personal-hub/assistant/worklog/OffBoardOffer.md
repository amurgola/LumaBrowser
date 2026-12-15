# OffBoardOffer

`extensions/personal-hub/assistant/worklog/OffBoardOffer.js`

Off-board work: when a focus session with no board task ends or is skipped, offers once, at the boundary, to put it on the board. The card is a StageCard of kind EndNote from producer Worklog, delivered at the Boundary with no sound, titled "Put this session on the board?", saying how long the work ran and the note, with "Add it as a task" (primary, `worklog.createTask`), "No, leave it" (`worklog.decline`) and a Text input carrying the suggested title (the title the user typed to start the session, else the note's first line, else "Work from a focus session"; the first live run suggested the note over the typed title, fixed). `links.sessionId` names the session; `dedupeKey` is `worklog.offboard:<sessionId>`. On yes it creates the task (origin Session) through the task store and ties the session's work-log entries (started, ended or skipped, note) to it; a second answer for the same session creates nothing. Declining changes nothing; the session and its note stay in the log either way.

## Construction

`new OffBoardOffer({ log, tasks, stage, now })`.

## Methods

- `offer(session, minutes)`: enqueues the card for a session with no task (the service calls it once per session).
- `answer({ card, actionId, input })` -> the created HubTask or null.
