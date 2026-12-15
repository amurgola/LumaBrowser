# ResurfacedTasks

`extensions/personal-hub/assistant/pulse/ResurfacedTasks.js`

Brings parked tasks back when their time comes (P3), so none expires silently, and handles the answer. For each task the store reports due (`dueToResurface(at)`) it first asks RulingRequestService (kind ResurfacedTask, delivery Boundary, requestedBy Pulse, dedupeKey `resurfaced:<taskId>`, `dismissable: false` so its card offers no "Not now") with the line "<title> is back, as you asked. Start it, keep it on the board, or park it until a new time.", then resurfaces it in the store (which emits TaskResurfaced). When the task was parked with a reason of the user's own (what they typed with "Remind me tomorrow", or the reason another park gave), the line says it between the two sentences: "Set aside because: <reason>." The two stock reasons (`PLAIN_REASONS`: parked again when it came back, and [TomorrowReminder](TomorrowReminder.md)`.REASON`) are left out. The reason travels in the request's `links: { taskId, reason }`, because resurfacing clears it on the task.

The answers: `start` ("Start it now", primary) starts a focus session on it; `keep` leaves it on the board; `done` completes it; `remindTomorrow` (labelled by `TomorrowReminder.label()`: "Remind me tomorrow" or "Remind me on Monday") sets it aside again until the next working day with the same reason and no second comment on the task; a time in the "Park it until" field parks it again until then, keeping the reason it came back with (or "Parked again when it came back" when it had none). A time that is not in the future asks again, with the same request that may not be put off and the same reason.

## Construction

`constructor({ tasks, requests, focus, reminder, now })`: AssistantTaskStore, RulingRequestService, FocusSessionService, [TomorrowReminder](TomorrowReminder.md), now().

## Methods

- `resurfaceDue(at)` -> `[taskId]`.
- `answer(request)`: the answered RulingRequest.
