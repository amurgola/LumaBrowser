# AnswerFlow

`extensions/personal-hub/assistant/AnswerFlow.js`

Routes the user's answers to the workstream that asked, on the one bus.

- CardResolved: producer Priority or any correction action (`StageCard.CORRECTION_ACTIONS`) to
  `PriorityEngine.handleCard`; Priority with `priority.delegate` also `DelegationService.requestHandOff`; Debrief with
  `links.debriefItemId` to `DebriefService.handleCard`, with `links.rulingRequestId` to
  `RulingRequestService.handleCard`; Focus (the stage's own end-of-session cards) to
  [SessionEndAnswer](focus/SessionEndAnswer.md)`.handleCard`; Pulse, Worklog and Delegation to their `handleCard`.
- A hand-off kept for the user (DelegationService's `handleCard` or `handleRulingAnswered` answering `{ keptTaskId }`, "Keep it myself" on a new hand-off): `PulseService.offerNextTask({ preferTaskId: keptTaskId })` in the same step, so the Idle screen's own offer, which [FocusFlow](FocusFlow.md) makes only once the answer has settled, finds the kept task already on screen and leaves it.
- RulingAnswered by `requestedBy`: Reply to `ReplyService.handleRuling`, Pulse to `PulseService.handleRuling`, Signals
  to `SourceTagger.handleRuling`, Delegation to `DelegationService.handleRulingAnswered`, Priority (kind Collision) to
  `PriorityEngine.addRuling(JSON.parse(answerValue))`.
- DebriefAnswered: MakeTask creates a task (origin Item), unless the item's problem already has a task on the board that is not done, which it keeps (one problem, one task; the first live run made a second "Nightly backup ran slow" beside the incident's); BlockSender adds a Drop ruling for the sender's contact
  (refused when the sender has no contact); Delegate starts a hand-off.

## Methods

- `new AnswerFlow({ services, bus, steps })`, `attach()` -> detach.
