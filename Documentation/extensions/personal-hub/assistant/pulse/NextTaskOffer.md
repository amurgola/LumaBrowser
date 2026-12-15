# NextTaskOffer

`extensions/personal-hub/assistant/pulse/NextTaskOffer.js`

The next-task suggestion at a boundary: one task from the top of the standing backlog, shown as a NextTask card (producer Pulse, delivery Boundary, no sound, dedupeKey `next-task`) with its one-line reason and four answers: "Start it" (accept, primary: starts a focus session on it), "Suggest another" (offers the next one, leaving out the ones passed over), "I will pick" (nothing more) and "Remind me tomorrow" (`remindTomorrow`, see below). It is offered even when the debrief was empty.

A task the user just kept for themselves ("Keep it myself" on a hand-off, see [DelegationService](../delegation/DelegationService.md)) can be offered in place of the backlog's top: the same card for that task, its line "You kept this one." and its why "You chose to do this yourself instead of handing it off.", replacing any live offer (same dedupe key). Whenever no session is working (focus state Idle or Break; not Working), and only for a task still open; otherwise nothing is offered.

## Construction

`constructor({ backlog, tasks, stage, focus, reminder, now })`: BacklogRanker, AssistantTaskStore, StageService, FocusSessionService, [TomorrowReminder](TomorrowReminder.md), now().

## Methods

- `offer({ excludeTaskIds, preferTaskId? })` -> the StageCard, or null when nothing is on the board (or, with `preferTaskId`, when a session runs or that task cannot be started).
- `handleCard({ card, actionId, input })`: only NextTask cards from the Pulse (the offer and its "Remind me tomorrow" follow-up).

## Remind me tomorrow

For a task the user cannot start yet because they are waiting on someone (asked for by the user on 2026-12-11). The fourth answer is labelled by [TomorrowReminder](TomorrowReminder.md)`.label()`: "Remind me tomorrow", or "Remind me on Monday" when the next working day is further off. Picking it parks nothing yet: it queues [RemindTomorrowCard](RemindTomorrowCard.md) for the same task, whose one box takes an optional comment (what the user is waiting on).

- The card's `remind` answer, or Enter in its box (`input`): `TomorrowReminder.remind(taskId, { comment })` posts the comment on the task (a comment on a tracker task, a Hub note on a local one) and parks the task until the start of the next working day. It leaves the board and comes back by itself through [ResurfacedTasks](ResurfacedTasks.md), saying why it was set aside.
- "Not now" (`skip`, also Escape): the task is left as it was.
- Either way the round goes on with a fresh offer that leaves out the tasks already passed over (a parked task is off the board, so it is not offered again). A task that is gone when the answer arrives gets a fresh offer in place of the comment card.
