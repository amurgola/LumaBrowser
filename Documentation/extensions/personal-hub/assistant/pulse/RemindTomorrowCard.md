# RemindTomorrowCard

`extensions/personal-hub/assistant/pulse/RemindTomorrowCard.js`

The follow-up card of "Remind me tomorrow" on a next-task offer. It is the pulse's own card (kind `NextTask`, producer `Pulse`, delivery Boundary, no sound, dedupeKey `remind-tomorrow:<taskId>`); [NextTaskOffer](NextTaskOffer.md) queues it and acts on its answer through [TomorrowReminder](TomorrowReminder.md).

- Title: the task's title. One line: "It leaves your board until then and comes back by itself."
- One text box, labelled "Waiting on something? Say what.", for an optional comment. Its placeholder says where the comment goes before anything is typed: "Optional. Posted on the task as a comment." for a task from a tracker, "Optional. Kept on the task." for a local one.
- Answers: `remind` (the primary, labelled as the reminder is called today, "Remind me tomorrow" or "Remind me on Monday") and `skip` ("Not now"). Enter in the box answers `input`. `CONFIRMING` (`remind`, `input`) are the answers that set the reminder; both carry what was typed.
- `links: { taskId, passedTaskIds, ask: 'remindTomorrow' }`: `ask` tells the card apart from the offer itself, and `passedTaskIds` lets the offer's round go on afterwards without repeating a task.

[CardView](../../ui/focus/CardView.md) draws it as a note card: the box first with the focus, no Save button, Escape picking "Not now".

## Methods

- `static build({ id, task, label, passedTaskIds = [], at })` -> the card's fields, for `StageService.enqueue`.
- `static isRemindCard(card)`: a NextTask card from the Pulse whose `links.ask` is `remindTomorrow`.
- `static commentFrom(input)`: the trimmed comment of a confirming answer, `''` when none was typed.
