# ItemFlow

`extensions/personal-hub/assistant/ItemFlow.js`

The path of one inbound item through the assistant (spec section 4) on the one bus.

| Event | Step |
| --- | --- |
| ItemReceived | when [SourceReader](signals/SourceReader.md) `wants` the item (a person's mail, or a message whose notification carried no text): `SourceReader.read(item)` first, as its own step outside the queue, so a slow read never holds up other items (it gives up after 20 seconds and the item goes on as it arrived); then `Correlator.correlate(item as it now is)`, one item at a time (queue `correlation`) |
| ItemCorrelated | a hand-off reply: `DelegationService.noticeReply`; a known issue: `ReplyService.reply` (KnownIssue); then triage |
| (triage) | the asked sender answering (an earlier item on the same thread from the same person whose latest triage has `askedSender` and `needsDetail`): `TriageService.retriage(askedId, { newItem, incident })`, always; else an item that attached without changing the picture stops; else `TriageService.triage(item, { incident })` |
| ItemTriaged | `PriorityEngine.decide` with the incident's severity as the floor and the superseded decision; `needsDetail` and not yet asked: `ReplyService.reply` (AskForDetail), then `TriageService.markAsked` only when a reply went out |
| DecisionMade | Debrief: `DebriefService.hold`; Park: the item's task (or a new one titled by [TaskTitle](TaskTitle.md)) `AssistantTaskStore.park`; then, when the decision has `supersedesId`, what the replaced decision set going is taken back: `DebriefService.withdrawSuperseded(supersedesId)`, every live card whose `links.decisionId` is the replaced decision `StageService.withdraw`n, and when the replaced decision was a Park and the new one is not, its item's task `AssistantTaskStore.resurface`d |

Interrupt cards come from the priority engine itself; Digest is left to the digest.

## Methods

- `new ItemFlow({ services, bus, steps })`, `attach()` -> detach.
