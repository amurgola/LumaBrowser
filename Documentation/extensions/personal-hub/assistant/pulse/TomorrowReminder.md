# TomorrowReminder

`extensions/personal-hub/assistant/pulse/TomorrowReminder.js`

"Remind me tomorrow": the user is waiting on someone before a task can move, so the task leaves their board until the start of their next working day and comes back by itself. The user asked for it on 2026-12-11 ("sometimes you are waiting on someone on something before you can actually start"), with an optional comment that is posted on the task.

- The task is parked through [AssistantTaskStore](../worklog/AssistantTaskStore.md)`.park` with a resurface time, never without one (P3), so [ResurfacedTasks](ResurfacedTasks.md) brings it back and asks. While parked it is hidden from the board and never offered.
- The time is [TimeWindows](../time/TimeWindows.md)`.nextWorkDayStart(now, workHours)`: the start of the first working day after today by the Work hours in the assistant's settings, in their time zone. With the default week a Friday reminder comes back on Monday at 08:00.
- The comment, when one was typed, is kept on the task with `AssistantTaskStore.addNote`: posted as a comment on a task from a tracker, kept as a Hub note on a local one. It is also the park reason, so the task comes back saying why it was set aside. A comment that cannot be kept is reported to `onError` and never stops the reminder. With no comment the reason is `REASON` ("You asked to be reminded").
- The answer is labelled for the day the task comes back: "Remind me tomorrow", or "Remind me on Monday" (the weekday by name) when the next working day is not tomorrow.

It is offered in three places: the next-task offer ([NextTaskOffer](NextTaskOffer.md), with [RemindTomorrowCard](RemindTomorrowCard.md) taking the comment), the end card of a session on a board task ([SessionEndAnswer](../focus/SessionEndAnswer.md), where the session note is the comment) and the question about a task that came back (ResurfacedTasks).

## Construction

`constructor({ tasks, settings, now, onError })`: AssistantTaskStore, AssistantSettingsRepository (the working week), now(), onError(error).

## Methods

- `label()` -> what the answer is called right now.
- `remind(taskId, { comment = '', commentKept = false })` -> the parked HubTask. `commentKept`: the comment is on the task already (the end of a session keeps its note itself, a task that came back had it posted the first time), so it is only used as the reason.
- `static labelAt(moment, workHours)` -> the label at a moment, for callers with no instance ([StageService](../focus/StageService.md)).

Built by [AssistantServices](../AssistantServices.md), one instance shared by the pulse and the end of a session.
