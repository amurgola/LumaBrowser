# WorkLogEventReader

`extensions/personal-hub/assistant/worklog/WorkLogEventReader.js`

Reads one assistant event as the work-log entry it stands for, in plain words: what happened, when (the event's own time, so a replay lands on the same moment), its context and task, and the ids and facts the views read back (`refs`: sessionId, minutes, note, decisionId, why, replyId, contactName, channel, purpose, text, delegationId, askedAt, checkBackAt, replyText, resurfaceAt, parkedUntil, incidentId, digestId, titles, and taskTitle on every entry with a task). Entry ids are deterministic (`entryId(kind, ...keys)`): sessions by session id, interrupts by decision, replies by reply, hand-offs by delegation (overdue also by check-back time), parking by task and resurface time, resurfacing by task and the time it was parked until, incidents and digests by id. Failed replies, non-interrupt decisions, empty digests and unrecorded events read as null.

## Construction

`new WorkLogEventReader({ tasks, items, contacts, now })`: the task store (titles, contexts), InboundItemRepository or null, a contact lookup or null, the clock.

## Methods

- `entryFor(name, payload)` -> entry fields or null.
- `static entryId(kind, ...keys)`.
- `static duration(minutes)`: 'under a minute', '50 min', '1 h 20 min', '2 days'.

A session on a board task reads "Started work on <task>" and "Ended the session on <task> after <length>". Off-board work (no task) is named by the title the user typed to start it: "Started a session on <title>, not on the board" and "Ended a session on <title>, not on the board after <length>"; with no title, "a session with no task". (The first live run showed the typed title nowhere in the log; fixed.) When the work is added to the board, [OffBoardOffer](OffBoardOffer.md) retells these entries under the task.

The note typed on the stage's end note ([EndNoteCard](../focus/EndNoteCard.md), producer `Focus`) is read from its `CardResolved` as a `SessionNote` entry keyed by the session, at the card's resolved time, with the session's task; a skip, an empty note, a withdrawn card or another producer's card reads as null.
