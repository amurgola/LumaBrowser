# WorkLogService

`extensions/personal-hub/assistant/worklog/WorkLogService.js`

The work log (workstream G): the record of what happened, written from the assistant's events (sessions and their notes, interrupts, replies, hand-offs and their outcomes, parked and resurfaced tasks, incidents, digests), read back by day, by context or by task as one ordered timeline. It is not the Hub's person and context timeline (timeline/TimelineService.js); its page is called "Work log" for that reason. Also offers to create a task for a session that ran with none (off-board work), through [OffBoardOffer](OffBoardOffer.md).

## Contract

```text
Contract (frozen):
  attach() -> unsubscribe: subscribes to every event (bus.subscribeAll) and writes the entries; a failing write
    never disturbs the event (the bus isolates it).
  record(entry) -> WorkLogEntry: entry is a WorkLogEntry or its fields (id and at filled in when missing).
  byDay(date, { timeZone? }) -> WorkLogEntry[]: date is YYYY-MM-DD in the user's zone; oldest first.
  byContext(contextId, { start, end }) -> WorkLogEntry[]
  byTask(taskId) -> WorkLogEntry[]
  handleCard({ card, actionId, input }): the "make this a task" offer after a session with no task.
Never: changes anything but the log; writes an entry for an event that did not happen.
```

## How it records

- [WorkLogEventReader](WorkLogEventReader.md) turns each event into at most one entry in plain words, at the event's own time, with its context and task. Recorded: FocusStarted, FocusEnded, FocusSkipped (with the length and the note), CardResolved of the stage's own end note with a note typed (a SessionNote entry, the session's one note; a skip, an empty note or a withdrawn card writes none), DecisionMade with outcome Interrupt (who, what, why), ReplySent with status Sent (to whom, why, which channel, the text), TaskDelegated, DelegationAnswered (how long it took), DelegationOverdue, TaskCreated, TaskCompleted (as TaskDone, "Finished <title>"), TaskParked, TaskResurfaced, IncidentOpened, IncidentResolved, DigestDelivered (not an empty one). Everything else writes nothing.
- An entry's id is made from what it is about (`wl_<Kind>_<subject>`), so a duplicate emit or a replay after a restart finds the entry and writes nothing; the off-board offer is made only when a session's end is written the first time, so it is never asked twice.
- A write that throws goes to the bus's `onError`; the next event is written as normal.
- `record` keeps an existing id (no second entry), fills the context from the task, and gives a note with `refs.sessionId` its session's one note id (a later note replaces the text).
- `byDay` takes the local day in an IANA zone (empty: the computer's zone) through [TimeWindows](../time/TimeWindows.md).

## Construction

`new WorkLogService({ log, tasks, stage, items, contacts, bus, now })`: `log` WorkLogRepository; `tasks` AssistantTaskStore; `stage` StageService; `items` InboundItemRepository (optional: what a reply or interrupt was about); `contacts` anything with `get(contactId) -> { name, contextId }` (optional; ContactPriorityRepository fits); `bus`; `now`.

## Wiring (for integration, H)

- Construct after the task store: `new WorkLogService({ log: new WorkLogRepository(db), tasks: assistantTaskStore, stage: stageService, items: new InboundItemRepository(db), contacts: new ContactPriorityRepository(db), bus, now })`, then call `attach()` once at startup (keep the unsubscribe for shutdown). Subscribe it before the renderer relay or after, the order does not matter.
- `CardResolved` with `card.producer === 'Worklog'` goes to `WorkLogService.handleCard({ card, actionId, input })`. The card is kind `EndNote`, delivered at the Boundary, silent, `links.sessionId`, actions `worklog.createTask` (primary) and `worklog.decline`, and a Text input with the suggested title (`actionId: 'input'` uses the typed title).
- The note typed on the end note card after the session ended reaches the log from that card's `CardResolved` (above); until the first live run nothing wrote it, so "It goes into your work log" was not true. A note given another way after the end can be written with `WorkLogService.record({ kind: 'SessionNote', taskId: session.taskId, summary: note, refs: { sessionId: session.id } })`. A note passed to `end({ note })` or `skip({ note })` is already on the FocusEnded or FocusSkipped session and is recorded with it.
- Done tasks: `TaskCompleted { task }` goes to `Correlator.resolveForTask(task.id)` (J); the work log writes its TaskDone entry from the same event through `attach()`, so nothing to call. The store emits it from `complete`; for a drag or a sync on the board, call `AssistantTaskStore.noticeDone(taskId)` on every `task.changed` with reason `moved` (see [AssistantTaskStore](AssistantTaskStore.md)).
- The Dashboard page: add `{ id: 'worklog', title: 'Work log', file: './ui/pages/HubWorkLogPage.js' }` to `manifest.dashboard.pages` and its files to `assets`: `./ui/worklog/WorkLogStyles.js`, `WorkLogEntryRow.js`, `WorkLogDayView.js`, `WorkLogContextView.js`, `WorkLogTaskView.js`, `WorkLogHandoffs.js`, `WorkLogReading.js`.
- What the page calls: `call('assistant', 'WorkLogService.byDay', [day, { timeZone }])` and the existing Hub method `listContexts`. It reloads on these Hub broadcast events: `assistant.FocusStarted`, `assistant.FocusEnded`, `assistant.FocusSkipped`, `assistant.DecisionMade`, `assistant.ReplySent`, `assistant.TaskDelegated`, `assistant.DelegationAnswered`, `assistant.DelegationOverdue`, `assistant.TaskCreated`, `assistant.TaskCompleted`, `assistant.TaskParked`, `assistant.TaskResurfaced`, `assistant.IncidentOpened`, `assistant.IncidentResolved`, `assistant.DigestDelivered`, and `context.changed`.
- No MCP tools, routes or settings sections. Nothing to do at shutdown beyond the unsubscribe.

## Methods

- `attach()`, `record(entry)`, `byDay(date, { timeZone })`, `byContext(contextId, { start, end })`, `byTask(taskId)`, `handleCard({ card, actionId, input })`.
