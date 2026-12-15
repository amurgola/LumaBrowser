# FocusFlow

`extensions/personal-hub/assistant/FocusFlow.js`

The focus loop's wiring on the one bus.

- FocusStarted (queue `focus`): a session on a board task sets the Hub's task in hand (`setFocusTask`).
- BoundaryReached (same queue, so starts and boundaries never interleave): four steps, each awaited and each failure
  logged without stopping the rest: `RulingRequestService.atBoundary({ kind })`, `DebriefService.atBoundary({ kind })`,
  `PulseService.offerNextTask({ excludeTaskIds: [session.taskId] })`, `StageService.atBoundary(kind)`.
- CardQueued: a Now card of a `StageService.BREAK_IN_KINDS` kind is pushed once (per `dedupeKey`, else id) through
  `PulseService.pushInterrupt`.
- StageChanged to Idle with no card: the next-task offer, unless the user just answered one or a boundary is waiting
  (the boundary offers it, so a session that ends gets one offer). The offer waits (`FlowSteps.whenSettled`) until the
  answer that left the screen Idle has been carried out, since its producer may queue a follow-up card (the check-back
  question of a hand-off) or change the task (hand it off); it then looks at the stage again, and is dropped when a
  boundary ran in the meantime.
- TaskDelegated, TaskParked and TaskCompleted: a live NextTask offer (`StageCardRepository.liveByDedupe('next-task')`)
  of that task is withdrawn (`StageService.withdraw`), then a fresh offer is made only if the screen is Idle with no
  card (`coldStart`).
- BacklogRanked (each pulse tick): `FocusSessionService.advance()` (the interval cue).
- TaskCompleted: `Correlator.resolveForTask(task.id)`.
- FocusEnded and FocusSkipped need nothing beyond their BoundaryReached.

## Methods

- `new FocusFlow({ services, bus, steps, setFocusTask })`, `attach()` -> detach, `coldStart()` (the launch offer).
