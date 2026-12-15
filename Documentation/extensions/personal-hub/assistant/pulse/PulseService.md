# PulseService

`extensions/personal-hub/assistant/pulse/PulseService.js`

The pulse (workstream F): the assistant's own clock. It ticks whether or not anything arrived, and on every tick resurfaces parked tasks whose time came (P3), asks the hand-offs to check themselves for overdue ones, creates recurring tasks ahead of time, raises the digest slot when one comes round, and re-ranks the standing backlog from the whole board (useful from a cold start with no inbound history). At a boundary it offers one next task.

Filled in by workstream F. See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; F fills in this class):
  start() / stop(): the timer (every intervalMs); start() runs one tick at once (cold start).
  tick(at?) -> Promise<TickReport { at, resurfaced: [taskId], overdue: [delegationId], digestSlot: ISO | null,
    createdRecurring: [taskId], backlog: [BacklogEntry] }>
    Resurfaces through the task store (which emits TaskResurfaced) and asks RulingRequestService for an answer or a
    new time (kind ResurfacedTask, delivery Boundary, dedupeKey 'resurfaced:<taskId>'); calls
    delegations.checkOverdue(at); emits DigestDue { slotAt } once per slot of settings.digestTimes
    (TimeWindows.nextClockTime) and lets DigestService build and deliver it; ranks the backlog (BacklogRanker) and
    emits BacklogRanked { backlog }.
  offerNextTask({ excludeTaskIds?, preferTaskId? }) -> Promise<StageCard | null>: on BoundaryReached, after the
    debrief: one NextTask card (delivery Boundary, producer Pulse) from the top of the backlog with its one-line
    reason and the actions accept (primary: starts a session on it), another, and pick myself. Null when the board
    is empty. preferTaskId (beyond the contract): a task the user kept for themselves on a hand-off, offered
    instead of the backlog's top with "You kept this one." (whenever no session is working: none, or a break).
  pushInterrupt({ title, body, refs }) -> Promise<{ delivered, failed }>: an interrupt also reaches the devices that
    receive interrupts (PushMessage kind Interrupt, at any hour). Integration calls it for every Now card of kind
    Interrupt or OverdueDelegation.
  handleCard({ card, actionId, input }): accept, another, pick myself on NextTask cards.
Never: delivers anything between the last evening slot and the morning slot except a ruling-approved interrupt;
lets a parked task expire silently.
```

## Construction

`constructor({ tasks, delegations, digests, backlog, recurring, requests, stage, focus, push, settings, bus, now = () => new Date(), intervalMs = PulseService.INTERVAL_MS, digestRecords, held = null, timer = PulseService.SYSTEM_TIMER, onError })`: tasks: AssistantTaskStore; delegations: DelegationService; digests: DigestService; backlog: BacklogRanker; recurring: RecurringTaskRepository; requests: RulingRequestService; stage: StageService; focus: FocusSessionService; push: DevicePush; settings: AssistantSettingsRepository; bus; now(); intervalMs (60000).

Added by F: digestRecords: DigestRepository (which slots were handled, so a slot runs once across restarts); held: DebriefRepository (read only, `listHeld()` for the awareness); timer: `{ setInterval, clearInterval }` (tests inject a fake one); onError(error, step): a step of a tick that failed (default: one console.error line). The class builds its helpers itself: [ResurfacedTasks](ResurfacedTasks.md), [RecurringTaskCreator](RecurringTaskCreator.md), [DigestSchedule](DigestSchedule.md), [NextTaskOffer](NextTaskOffer.md).

`reminder` (optional): the [TomorrowReminder](TomorrowReminder.md) behind "Remind me tomorrow", shared by ResurfacedTasks and NextTaskOffer. [AssistantServices](../AssistantServices.md) passes the one the end of a session uses too; left out, the pulse builds its own over `tasks` and `settings`.

## Methods

- `start()`
- `stop()`
- `tick(at)`
- `offerNextTask(options)`
- `pushInterrupt(interrupt)`
- `handleCard(resolution)`
- `handleRuling({ request })`: on RulingAnswered with `requestedBy` Pulse, the answer to a resurfaced task (start it, keep it, done, remind me tomorrow, or park it until a new time).
- `awareness()`: what the last tick saw, `{ at, window, board, parked, delegated, held, backlog }` (ids; window is the TimeWindow from WorkHours), or null before the first tick.

## A tick

Every step works from the tick's own time, and each is idempotent, so a tick after a gap (the machine slept, the app was closed) catches up without firing anything twice. A failing step goes to `onError` and the tick carries on with the others. `start()` runs one tick at once (cold start) and then every `intervalMs`; a timer firing while a tick still runs joins that tick.

1. Resurface: every parked task whose time has come (`tasks.dueToResurface(at)`) gets a ResurfacedTask ruling request first, then `tasks.resurface(id)`. The request is delivered at a Boundary: during a session at the next boundary, with no session at once on the idle screen. A parked task never expires silently.
2. Overdue hand-offs: `delegations.checkOverdue(at)` (workstream K raises its own cards).
3. Recurring tasks: [RecurringTaskCreator](RecurringTaskCreator.md) creates each due occurrence once (lead days ahead, catch-up after the app was off, the last day of any month).
4. Digest: [DigestSchedule](DigestSchedule.md) runs the latest slot of the digest times if it has not been handled (emits DigestDue, builds, delivers). After the last slot of the day only a slot within 5 minutes is still run; otherwise nothing is sent until the morning slot.
5. Backlog: `backlog.rank({ at })`, emits BacklogRanked, and records the awareness.

## Wiring

What integration (workstream H) does to put the pulse in the running Hub. Nothing here is wired yet; F did not edit any shared file.

### Construction

Build once in the Hub's assistant composition, after the other services:

```js
const push = new DevicePush({
  devices: deviceRegistrationRepository, settings: assistantSettingsRepository,
  publish: sharing ? (fields) => sharing.publishEvent(fields) : null,        // SharingHostService, null when Network Sharing is off
  listPaired: sharing ? () => sharing.listTokens().filter((token) => !token.revoked).map(({ id, label }) => ({ id, label })) : null,
  now,
});
const backlog = new BacklogRanker({ tasks: assistantTaskStore, incidents: incidentRepository, delegations: delegationRepository,
  contacts: contactPriorityService, contexts: contextService, calendar: calendarService, model: assistantModel,
  judgement: new RankBacklogJudgement(), items: inboundItemRepository, settings: assistantSettingsRepository, now });
const digests = new DigestService({ digests: digestRepository, decisions: decisionRepository, items: inboundItemRepository,
  debrief: debriefService, focus: focusSessionService, push, settings: assistantSettingsRepository,
  contacts: contactPriorityService, contexts: contextService, bus, now });
const pulse = new PulseService({ tasks: assistantTaskStore, delegations: delegationService, digests, backlog,
  recurring: recurringTaskRepository, requests: rulingRequestService, stage: stageService, focus: focusSessionService,
  push, settings: assistantSettingsRepository, bus, now, digestRecords: digestRepository, held: debriefRepository });
```

`publish` is the one route to devices: each call publishes one sharing event whose `owner` is the device's credential id, so only that device's event stream sees it ([SharingEventAudience](../../../../core/network-sharing/host/events/SharingEventAudience.md)). Pass null when sharing is off; pushes then answer `failed` with a plain reason and never throw. Tests use a fake publisher only.

### Events to subscribe (on the AssistantEventBus)

- BoundaryReached: in this order, `debrief.atBoundary(...)`, then `pulse.offerNextTask({ excludeTaskIds: [session.taskId] })` (the task that just ended is not offered again), then `stage.atBoundary()` so the Boundary cards show. The offer happens even when the debrief is empty.
- CardResolved with `card.producer === 'Pulse'`: `pulse.handleCard(resolution)` (NextTask: accept starts a session, another offers the next one, pick does nothing, remindTomorrow asks for an optional comment and then parks the task until the next working day, see [NextTaskOffer](NextTaskOffer.md)).
- RulingAnswered with `request.requestedBy === 'Pulse'`: `pulse.handleRuling({ request })`. The Ruling card itself is answered through RulingRequestService.handleCard as for every other ruling request.
- Every Now card of kind Interrupt or OverdueDelegation (CardRaised / the stage's Now delivery): `pulse.pushInterrupt({ title: card.title, body: card.lines.join(' '), refs: card.links })`. Interrupts reach the devices that take break-ins at any hour.
- DigestDelivered: forward to the renderer as `assistant.DigestDelivered` (the digest widget reloads on it).

### The raw relay gate

The intercepted-notification relay to devices lives in core ([HostAlertSources](../../../../core/network-sharing/host/events/HostAlertSources.md) `_attachInterceptor`, which publishes each intercepted notification, and the `hub.item` path). F may not edit core. Integration adds one check before each such publish: ask the Hub extension for `DevicePush.mayRelayRaw(notification)` (synchronous, never throws) and skip the publish when it answers false. True under Deliver everything (the default, behaviour as today), false under Let the Hub decide. If the Hub extension is not loaded the relay stays as it is.

### Startup and shutdown

`pulse.start()` when the extension starts and `settings.enabled` is true (and when the user turns the assistant on); `pulse.stop()` at shutdown and when it is turned off. The first tick catches up on what was missed while the app was off: resurfaced tasks at once, recurring occurrences once each, a daytime digest slot that was missed.

### UI door methods

The UI calls `call('assistant', '<Service>.<method>', [args])` and expects `{ success, result }` (or the bare result):

- `AssistantSettingsRepository.load()`, `AssistantSettingsRepository.save(fields)`: [AssistantSection](../../ui/settings/AssistantSection.md).
- `DevicePush.listDevices()`, `DevicePush.setDevice(fields)`: the device rows in AssistantSection.
- `DigestService.list({ limit })`: [DigestView](../../ui/widgets/DigestView.md).

### Settings section and widget registration

- Settings > Hub: add `sections.assistant = new AssistantSection(this)` in HubSettingsTab (and in the Dashboard settings panel if wanted). It leaves an empty `#ext-hub-asRepliesSlot` near the top for workstream E's replies master switch.
- Dashboard: add `{ id: 'digest', title: 'Digest', file: './ui/widgets/HubDigestWidget.js', w: 4, h: 5, context: 'widgetContext' }` to the manifest widgets, and serve `./ui/widgets/DigestView.js`, `./ui/widgets/HubDigestWidget.js`, `./ui/settings/AssistantSection.js` (and C's `./ui/focus/SoundPlayer.js`, which AssistantSection imports) with the other UI files.
- Digest lines that open: DigestView takes an optional `open(entry)`. Wire it in HubDigestWidget `_renderShell` (and on the focus idle screen) to the Hub's existing openers: `entry.taskId` to the task detail (HubTaskDetail `open`), else `entry.itemId` to the item's thread. Without it the lines stay plain text.
- Focus idle screen (optional): `new DigestView({ call, open }).mount(container)`.
- The replies master switch (`repliesEnabled`) lives in AssistantSection and saves through `AssistantSettingsRepository.save`; nothing else to wire.

### Routes and tools

None needed. The door methods above are the whole API.
