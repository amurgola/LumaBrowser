# DebriefService

`extensions/personal-hub/assistant/debrief/DebriefService.js`

The "while you were away" debrief (workstream D): the queue of held items shown at a boundary, capped (P4) and chosen and ordered by the assistant, never by age alone. Overflow waits for the next boundary or the digest; nothing held is ever lost.

Built by workstream D. See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; D fills in this class):
  hold({ item, decision, kind? }) -> DebriefItem: called for a Debrief decision; kind defaults by the triage
    (Inform for an incident still waiting on detail, Confirm for a request, Classify otherwise); allowed answers
    by kind. Emits ItemHeld { debriefItem }.
  atBoundary({ kind }) -> Promise<DebriefItem[]>: puts shown-but-unanswered items back to Held, re-ranks the whole
    held queue (AssistantModel with the RankHeld judgement; rules without a model: severity, priority contact,
    context order, age), marks the top settings.debriefCap as Shown and enqueues one StageCard each (kind
    Debrief, delivery Boundary, producer Debrief, correction true when it carries a decision). Returns the shown
    items; an empty list enqueues nothing (an empty debrief is skipped).
  answer(debriefItemId, { action }) -> DebriefItem: action is one of its allowed DebriefActions. Emits
    DebriefAnswered { debriefItem, answer }; the downstream action is the listener's (MakeTask: G's task store;
    BlockSender: a Drop ruling through A; Delegate: K; MarkImportant and Dismiss: recorded).
  releaseToDigest() -> DebriefItem[]: every held item, marked Digested, for the digest when no session runs at a
    slot (F calls it).
  handleCard({ card, actionId, input }): the answer picked on a Debrief card.
Never: drops a held item, shows more than the cap, or shows anything while a session is working.
```

## How it behaves

- **Holding.** `hold` keeps one entry per inbound item: holding an item that is already held or shown returns that entry (its `decisionId` brought up to the newest decision) and emits nothing, so an item never appears twice. The kind comes from the newest triage (`TriageRepository.latestFor`): Inform when the item belongs to an incident and triage still needs detail; Confirm for a Request message kind or a request severity (ImmediateRequest, DeadlineRequest, OpenRequest); Classify otherwise. The prompt is one plain question per kind.
- **Allowed answers** (the first is the card's primary action): Classify: MakeTask, MarkImportant, Dismiss, BlockSender. Confirm: MakeTask, Delegate, Dismiss. Inform: Dismiss, Delegate. When the decision's first action is Delegate or triage says someone else is needed, Delegate moves to the front (added when the kind lacks it).
- **At a boundary.** Items shown at an earlier boundary and not answered go back to Held and their old cards are withdrawn. The whole held queue is ranked through `AssistantModel.judge` with [RankHeldJudgement](../judgement/RankHeldJudgement.md) (its rules when there is no model). The service keeps the result safe: ids the model did not name follow in the rules' order, unknown ids are ignored, so every held item keeps a rank and none is dropped. Every held item's rank is stored; the top `AssistantSettings.debriefCap` are marked Shown and get one card each from [HeldItemCard](HeldItemCard.md): Boundary, silent, `rank` in order, `why` the ranking's line, triage's evidence attached, the correction when it has a decision, `dedupeKey` `debrief:<id>`. The rest stay Held for the next boundary or the digest. An empty queue returns `[]` and enqueues nothing, so the stage goes straight on to the next-task offer.
- **Answering.** `handleCard` takes a DebriefAction picked on a Debrief card; a withdrawn card or another action id (the correction actions belong to the priority engine) does nothing. `answer` records the same and also withdraws the item's live card (an answer by another route). An answer must be one of the item's allowed answers, and an answered or digested item cannot be answered again. `DebriefAnswered` carries `debriefItem` and `answer`, plus `item` (the InboundItem) and `decision` (the PriorityDecision), either null when unknown, so its listeners need no lookup. The debrief never calls another workstream: the downstream action is the listener's.
- **The digest.** `releaseToDigest` takes every Held item (not one on screen), ranks them with the rules (it is synchronous, so no model), stores the ranks, marks them Digested and returns them most important first. Calling it is F's statement that they are going into the digest it is building; a Digested item is never shown in a debrief or released again.
- **A superseded decision.** `withdrawSuperseded(decisionId)` (beyond the contract, called by [ItemFlow](../ItemFlow.md) when a new decision names the old one in `supersedesId`): the held or shown entry of that decision is marked Superseded and its card withdrawn; it is never shown again and never released to a digest. Returns the entry, or null when the decision held nothing open. As a safety net, `atBoundary` and `releaseToDigest` do the same for any Held entry whose decision `DecisionRepository.isSuperseded` reports replaced, before ranking. An item held again under its new decision keeps its one entry (`hold` brings its `decisionId` up to date first), so only an entry still under the replaced decision is withdrawn.
- **One entry per conversation** (added by R1). Holding a person's message whose conversation (its feed item, `threadId`) already has a held or shown entry for an earlier message folds them into one: the most severe stands (triage's severity, else the decision's; the newest message among equals), the others are marked Superseded with `coveredBy` naming the one that stands and their cards withdrawn, and the standing entry's own live card is withdrawn too, so the next boundary rebuilds it with one plain line saying the other messages of the conversation are covered ([HeldItemCard](HeldItemCard.md)). `hold` then returns the entry that stands and emits ItemHeld only when that is the new one. Answering it answers the conversation: nothing else of it is open. Entries stored before this rule are folded the same way at every boundary and at the release to the digest, before ranking. Nothing held is lost: a folded entry's message belongs to the conversation the standing entry stands for, and a more severe earlier message is never replaced by a lesser later one. A machine source's alerts in one channel are separate signals and are never folded. (The first real loop gave six held entries, and the same card three times per boundary, for one mail conversation.)
- **Cards and a restart.** The queue is the `hub_assistant_debrief` table, and each shown item stores the id of its live card (`cardId`, cleared when the card closes); no card id is kept only in memory. At every boundary, including the first after a restart, the cards of items shown before and not answered are withdrawn and those items go back to Held before the new top is shown, so the screen never holds more than the cap and an item never has two cards. `answer` takes the stored card back, so it works across a restart too.

### Ranking choices

The rules order is in [RankHeldJudgement](../judgement/RankHeldJudgement.md): content that cannot wait (an outage, something needed now, a deadline) first; then a priority contact's messages; then severity, context order, age. With a priority contact's small talk (scenario 2a) and a "need this today" (scenario 5) held together, the deadline leads and the small talk follows it: the debrief exists to say what to do now, a deadline today loses value with every boundary it waits, and small talk does not; the priority flag is weight, never a trump (spec A), so it lifts the person above every other non-urgent item but not above time-bound content.

## Construction

`constructor({ debrief, items, stage, model, judgement, settings, bus, now, triage = null, decisions = null, contacts = null, contexts = null })`

- `debrief`: [DebriefRepository](DebriefRepository.md); `items`: InboundItemRepository (I); `stage`: StageService (C); `model`: AssistantModel; `judgement`: a `RankHeldJudgement`; `settings`: AssistantSettingsRepository; `bus`; `now`.
- Optional readers, each read through [HeldEntries](HeldEntries.md) (missing: that part reads as unknown and the rules rank without it): `triage`: TriageRepository (B); `decisions`: DecisionRepository (A); `contacts`: ContactPriorityRepository (A); `contexts`: the Hub's `context/ContextRepository` (or anything with `list()` in the user's order).

## Wiring

For integration (H).

- **Construct** once per bus, after the repositories:
  - `new DebriefService({ debrief: new DebriefRepository(db), items: new InboundItemRepository(db), stage, model: assistantModel, judgement: new RankHeldJudgement(), settings: new AssistantSettingsRepository(db), bus, now, triage: new TriageRepository(db), decisions: new DecisionRepository(db), contacts: new ContactPriorityRepository(db), contexts: new ContextRepository(db) })`
  - `new RulingRequestService({ requests: new RulingRequestRepository(db), stage, bus, now })` (see [RulingRequestService](RulingRequestService.md)).
- **Subscribe** on the one bus:
  - `DecisionMade` with outcome Debrief: `debrief.hold({ item, decision })`.
  - `CardResolved` with `card.producer === 'Debrief'`: `debrief.handleCard(payload)` when `card.links.debriefItemId`, `rulingRequests.handleCard(payload)` when `card.links.rulingRequestId`. Both services ignore what is not theirs, so calling both is also safe.
  - `BoundaryReached`: in this order, and awaited: `rulingRequests.atBoundary({ kind })`, then `await debrief.atBoundary({ kind })` (it may wait on the model), then F's next-task offer, then C's `StageService.atBoundary(kind)`. The bus calls subscribers synchronously and does not wait for promises, so H must run this sequence in one handler rather than as separate subscribers.
  - `DebriefAnswered` (the downstream actions, by `answer`): MakeTask: G's `AssistantTaskStore.create` from `payload.item` (title, context, item id); BlockSender: A's `PriorityEngine.addRuling` with outcome Drop for `payload.item.contactId` (or its source); Delegate: K's delegation flow (the check-back time is asked through `RulingRequestService`); MarkImportant and Dismiss: nothing beyond the record (G's work log sees the event).
  - `RulingAnswered`: the workstream in `request.requestedBy`.
- **F** calls `releaseToDigest()` at a digest slot when no session is running and puts the returned items, in order, into the digest.
- **Voice or other inputs** (later): `new DebriefAnswerLoop({ stage, input }).run()` when a debrief or ruling card is on screen; see [DebriefAnswerLoop](DebriefAnswerLoop.md). Taps on the screen keep going through `StageService.resolve`.
- **UI**: none. D draws nothing; C draws the Debrief and Ruling cards. No routes, tools or settings rows. Startup and shutdown need nothing: the queue and the questions are stored.
- **Settings**: `AssistantSettings.debriefCap` (default 3).
