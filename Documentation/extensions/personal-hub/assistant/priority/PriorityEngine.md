# PriorityEngine

`extensions/personal-hub/assistant/priority/PriorityEngine.js`

The priority engine (workstream A): turns a triaged item into a PriorityDecision by the rubric, which is data (P7): company (context) x person x severity x time window x focus state, most specific ruling first.

The rubric it decides with is [RulingRubric](RulingRubric.md) (the stored rulings over [DefaultRulings](DefaultRulings.md)); the reason on every decision and `explain()` come from [RulingWords](RulingWords.md); the rank of an interrupt card comes from [PriorityOrder](PriorityOrder.md). See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; A fills in this class):
  decide({ item, triage, at?, focusState?, supersedesId? }) -> PriorityDecision
    item: InboundItem, triage: TriageResult. at defaults to now(); focusState defaults to focus.focusState(). Builds
    RulingFacts (the sender's priority flag from contacts, the time window from TimeWindows over the settings'
    WorkHours) and picks with Ruling.pick over the enabled rulings. Records the outcome ruling and the first-action
    ruling (rulingId may be null only when nothing matched: then Drop for Spam, else Debrief). A Debrief outcome
    while no session runs becomes Digest (F's rule, applied here so the decision says so). A Park outcome gets
    resurfaceAt = at + the ruling's resurfaceAfterMinutes. Stores the decision, emits DecisionMade { decision, item }.
    For Interrupt it also enqueues one StageCard (kind Interrupt, delivery Now, sound BreakIn, producer Priority,
    correction true, firstAction's action marked primary, links.decisionId). Re-evaluating an item passes
    supersedesId (the decision it replaces).
  correct({ decisionId, direction }) -> { decision, ruling }
    direction: CorrectionDirection. Saves a Correction ruling scoped to the item's sender and message kind (and its
    context), outcome Interrupt (ShouldHaveInterrupted, with the message kind as the content condition) or Debrief
    (ShouldHaveWaited); marks the decision corrected; emits DecisionCorrected { decision, ruling }.
  addRuling(ruling) -> Ruling: validates and saves a ruling (a collision the user settled: "when X and Y collide,
    do Z"); origin User unless given.
  explain(decisionId) -> { decision, outcomeRuling, actionRuling } or null: why something interrupted or not.
  handleCard({ card, actionId, input }): the correction actions (StageCard.CORRECTION_ACTIONS) on any card, and
    the actions of its own Interrupt cards.
Never: interrupts without a matching ruling, lets a priority flag alone decide, sends anything, or reads the
board.
```

## How it decides

- The facts: the item's context and sender, the sender's priority flag, the triage's severity, message kind, needs detail and who is needed, the time window, the focus state and the source kind.
- The outcome ruling and the first-action ruling are picked separately with `Ruling.pick` (most specific first, then the person weight, then Correction over User over Profile over Default), so a delegate-first ruling never changes whether something interrupts.
- A priority flag is only a weight: the rubric refuses any ruling that interrupts without a severity or message kind condition, so no sender or flag alone ever interrupts.
- The decision also records `contactId`, `contextId` and `messageKind` (additions by A), which is what a correction is scoped to.
- `correct()` saves a Correction ruling scoped to the decision's severity, message kind, sender and context (with no sender, its source kind). A later identical item follows it; a different sender, kind or context does not. A newer correction with the same scope replaces the older one. It is never a blanket rule.
- `explain()` adds `why`, the decision's reason in plain words: "Goes in the next digest because it matches a confirmed outage, in Contoso, after hours or at the weekend (from your profile ruling R4)."
- Rulings name contexts and people by id, so renaming, splitting or reordering contexts changes nothing in the rubric.

## The interrupt card

Title from the item; lines: the content (clipped to 160 characters) and "From X, in Ctx"; `why` is the reason; `rank` from PriorityOrder (severity, then context order, then priority, then age); `dedupeKey` `interrupt.<itemId>`. Actions: `priority.delegate` ("Hand it to <name>", or "Hand it off") and `priority.handle` ("I will handle it"); the ruling's first action is marked primary. Correction actions come from StageCard.

## Construction

`constructor({ rulings, decisions, contacts, settings, focus, stage, items, contexts = null, bus, now = () => new Date() })`: rulings: RulingRepository; decisions: DecisionRepository; contacts: ContactPriorityService; settings: AssistantSettingsRepository; focus: FocusSessionService; stage: StageService; items: InboundItemRepository; contexts: the Hub's ContextService (`list()`), optional (addition by A: without it every item ranks as having no context and contexts are not named in reasons); bus: AssistantEventBus; now() returns a Date.

## Methods

- `decide(request)`
- `correct(correction)`
- `addRuling(ruling)`
- `explain(decisionId)`: adds `why` to the contract's shape.
- `handleCard(resolution)`: returns `correct()`'s `{ decision, ruling }` for a correction action on a card with `links.decisionId`, and null for anything else (its own `priority.delegate` and `priority.handle` need nothing from the engine; see Wiring).

## Wiring

For integration (H). Everything here is built only when `AssistantSettings.enabled`, after C's StageService and FocusSessionService and I's InboundItemRepository.

- **Construct**:
  - `const people = { listContacts: () => contactRepository.listContacts(), identitiesOf: (id) => contactRepository.identitiesOf(id), affiliations: (id) => affiliationRepository.ofContact(id), relations: (id) => relationService.of(id), contexts: () => contextService.list() }` (the Hub's own ContactRepository, AffiliationRepository, RelationService and ContextService; one adapter serves both services below).
  - `const priority = new ContactPriorityService({ contacts: new ContactPriorityRepository(db), model: assistantModel, judgement: new InferContactPriority(), people, bus, now })`.
  - `const engine = new PriorityEngine({ rulings: new RulingRepository(db), decisions: new DecisionRepository(db), contacts: priority, settings: new AssistantSettingsRepository(db), focus: focusSessionService, stage: stageService, items: new InboundItemRepository(db), contexts: contextService, bus, now })`.
  - `const importer = new ProfileImporter({ rulings: new RulingRepository(db), contexts: contextService, people, priority, settings: new AssistantSettingsRepository(db), recurring: new RecurringTaskRepository(db), now })`.
  - `const rubric = new RubricService({ rulings: new RulingRepository(db), contacts: new ContactPriorityRepository(db), contexts: contextService, now })`.
- **Subscribe** on the bus:
  - `ItemTriaged` (B) -> `engine.decide({ item, triage })`, reading the item from InboundItemRepository by `triage.itemId` when the payload has none. A re-evaluation passes `supersedesId`.
  - `CardResolved` with `card.producer === 'Priority'`, and any card's correction action (StageCard.CORRECTION_ACTIONS) -> `engine.handleCard(payload)`.
  - `CardResolved` with `card.producer === 'Priority'` and `actionId === 'priority.delegate'` -> K's `DelegationService.requestHandOff({ taskId: card.links.taskId, itemId: card.links.itemId })` (the card's links carry `decisionId`, `itemId`, `taskId`, `incidentId`). `priority.handle` needs nothing: the card closes.
  - `RulingAnswered` for a `Collision` request -> `engine.addRuling(answer's ruling)`. No workstream raises Collision requests yet; until one does, the Settings add form (RulingsSection) is the only way to add a collision ruling.
  - Contacts: after the Hub creates or merges a contact, or changes an affiliation or relation, call `priority.infer(contactId)`. Once at startup, call `priority.inferUnset()`. Both are async and never touch a flag the user set.
- **Events it emits**: DecisionMade, DecisionCorrected, ContactPriorityChanged; they reach the renderer through the bus-to-broadcast seam in Contracts.md. The settings UI listens to none of them.
- **UI calls** through the `assistant` door, `call('assistant', '<ServiceClassName>.<method>', [arguments])`, so the door must expose these three services by class name:
  - [RulingsSection](../../ui/settings/RulingsSection.md): `RubricService.list`, `RubricService.choices`, `RubricService.setEnabled`, `RubricService.setOutcome`, `RubricService.remove`, `RubricService.add`, `ProfileImporter.read`, `ProfileImporter.plan`, `ProfileImporter.apply`. It reads replies as `{ success, result }` (a bare result also works) and shows `error` on failure.
  - [ContactAbout](../../ui/settings/ContactAbout.md) (the priority row of [ContactProfileForm](../../ui/settings/ContactProfileForm.md)): `ContactPriorityService.get`, `ContactPriorityService.setByUser`, `ContactPriorityService.infer`. The row stays hidden when the door answers with an error, so the Hub works with the assistant off.
- **Where the UI mounts**:
  - RulingsSection is a HubSection: register it in the Hub settings tab (`ui/HubSettingsTab.js` / `ui/widgets/HubSettingsPanel.js`) after the Contexts section, as `new RulingsSection(tab)`, like the other sections (`html()`, `bind(container)`, `load()`).
  - The priority checkbox needs no wiring of its own: ContactAbout draws it, so it appears wherever ContactAbout is used, including PersonView (workstream E) with no change there.
  - The contexts order (ContextsSection, drag or Up and Down, then "Save contexts") is the company ranking; nothing else to wire.
- **For other workstreams**: PriorityOrder (`PriorityOrder.of(contextService.list())`, `compare`, `rankOf`) is there for D (debrief order) and F (backlog and digest order), so every list ranks the same way.
- **Schema**: three columns added to `hub_assistant_decisions` (`contact_id`, `context_id`, `message_kind`), in the CREATE TABLE and as ALTERs for older tables.
