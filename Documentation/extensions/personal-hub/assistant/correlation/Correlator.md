# Correlator

`extensions/personal-hub/assistant/correlation/Correlator.js`

Correlation (workstream J, P11): one problem, one task. Every new item is compared with what is open before triage; a match is attached (no new task), a new problem opens one incident and one task. Urgency follows what the signals say together about scope and severity, never how many there are: on every attachment the whole incident is re-read and the reassessment records why urgency did or did not change. See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen; J fills in this class):
  correlate(item) -> Promise<CorrelationResult>
    Matches by context, affected system, time proximity and the MatchIncident judgement (rules without a model).
    Attached: stores an IncidentAttachment with the AssessScope judgement's changedPicture, severity and reason,
    links the item to the incident and its task, emits IncidentUpdated { incident, attachment }; changedPicture
    false means it attaches silently (no new decision). Opened (the item looks like a problem and nothing
    matched): one incident and one task (AssistantTaskStore.create, origin Incident), emits IncidentOpened {
    incident, itemId }; changedPicture true. Neither: a plain item, changedPicture true (it still needs its own
    decision). Always emits ItemCorrelated { result }.
  resolve(incidentId) -> Incident: state Resolved with everything attached. Emits IncidentResolved { incident }.
  resolveForTask(taskId) -> Incident | null: resolving the task resolves its incident.
  split({ itemId }) -> Incident: moves one item out into its own incident. Emits IncidentCorrected { kind:
    'split', incidentIds, itemIds }; the correction is remembered for matching.
  merge({ intoIncidentId, fromIncidentId }) -> Incident: emits IncidentCorrected { kind: 'merge', ... }.
Never: counts signals to raise urgency, opens a second task for an open incident, or interrupts by itself (a raised
severity goes back through triage and the priority engine).
```

## How one item is correlated

1. **A reply to a hand-off first.** [DelegateReplyMatcher](DelegateReplyMatcher.md) looks at the context's waiting list. The sender must be the contact a task was handed to (Waiting or Overdue), writing after they were asked; then the same conversation as the task's items, else the only task waiting on that person, else the [MatchIncident judgement](../judgement/MatchIncidentJudgement.md) reading which of their tasks it is about. A match attaches the item to the task (and to the task's open incident, `changedPicture` false, with the reason), and the result carries `delegationId` and `changedPicture: false`: no new decision; K's `noticeReply` hears ItemCorrelated and brings the task back with the reply (scenario 14). Wording alone never makes this match.
2. **Candidates.** Every open incident plus the ones resolved less than `REOPEN_MS` (30 minutes) ago, each with its attached items, minus the incidents the user split this kind of item away from ([IncidentCorrector](IncidentCorrector.md)`.blockedFor`). Board tasks of the same context that no incident owns (at most 30, newest first) are offered too. Neither the model nor the rules ever see a blocked incident.
3. **MatchIncident** through [AssistantModel](../judgement/AssistantModel.md) (rules with no model). An id the judgement was not offered is ignored.
4. **Matched an incident:** the incident is re-read with the [AssessScope judgement](../judgement/AssessScopeJudgement.md). The severity it is assessed at is its own `severity`, else the most severe triage of its items in the [assistant context](AssistantContextKeeper.md). Urgency changes only when the judgement says the picture changed **and** its severity is higher than before; otherwise the attachment records the reason with the severity unchanged. The attachment is stored, the incident's last-seen time, severity, state (Confirmed at ConfirmedOutage or Degraded) and running summary ([IncidentWording](IncidentWording.md)) are updated, the item is linked to the incident and its task, and IncidentUpdated is emitted. A raised result carries `severity` (the floor for the re-decision) and `supersedesId` (the newest decision about any item of the incident: from the context's recent list, and for items older than its window from the `decisions` repository when one is given).
5. **Matched a resolved incident:** it reopens (state Suspected, `resolvedAt` cleared, the task reopened if it was done) and `changedPicture` is true with the reason "It came back after being resolved: ...", so it is decided again.
6. **Matched a board task, or nothing, and it reads as a problem:** one incident opens, on the matched task or on one new task (`AssistantTaskStore.create`, origin Incident, the item linked). IncidentOpened.
7. **Matched a task but not a problem:** linked to the task (`attached`, no incident), `changedPicture` true: it still needs its own decision.
8. **Neither:** a plain item, `changedPicture` true; it carries on to triage.

ItemCorrelated is always emitted, once, after the item is stored where it belongs.

## Late items, resolve and reopen

- `resolve(incidentId)` follows merges, sets Resolved and `resolvedAt` (attachments stay: everything attached is resolved with it) and completes the task when it is not done yet. `resolveForTask(taskId)` resolves the task's open incident without touching the task (it is already done) and answers null when there is none.
- A late item reopens a resolved incident only within `REOPEN_MS` (30 minutes) of its resolution, and only when the same conversation, the same feed or the same system says it is the same failure (the rules never reopen on words alone). After that window a resolved incident is no longer a candidate, so a new problem an hour later opens a new incident and a new task.

## Known issue

`knownIssue` is true when a person's message attaches to an incident that something or someone else had already reported (they are not among its senders and no report names them). E may tell them it is already known, within their reply policy. Correlation never sends anything.

## Corrections

`split` and `merge` are [IncidentCorrector](IncidentCorrector.md)'s: a split item gets an incident and a task of its own (IncidentCorrected, then IncidentOpened and ItemCorrelated with `opened` so it is triaged and decided like a new problem); a merge moves every item, closes the folded incident's task and deletes the folded incident. Both are rows of `hub_assistant_incident_corrections` ([IncidentCorrectionRepository](IncidentCorrectionRepository.md)), so they survive a restart.

## Construction

`constructor({ incidents, items, tasks, context, model, matchJudgement, scopeJudgement, corrections, decisions, bus, now })`: incidents: [IncidentRepository](IncidentRepository.md); items: InboundItemRepository (I's; the Correlator writes only the `incident_id` and `task_id` link of an item, through its `attach`, as the contract says it links the item); tasks: AssistantTaskStore (G); context: [AssistantContextKeeper](AssistantContextKeeper.md); model: AssistantModel; matchJudgement: `new MatchIncidentJudgement()`; scopeJudgement: `new AssessScopeJudgement()`; corrections: `new IncidentCorrectionRepository(db)` (J's addition); decisions: A's DecisionRepository, optional (J's addition; without it an incident whose items are all older than the context's 24 hour window has no `supersedesId`); bus; now().

## Wiring (for integration, H)

Construct (after the repositories, with the one bus):

```js
const incidents = new IncidentRepository(db);
const corrections = new IncidentCorrectionRepository(db);
const contextKeeper = new AssistantContextKeeper({ tasks: taskStore, delegations: delegationRepository, incidents, items: itemRepository,
  triage: triageRepository, decisions: decisionRepository, focus: focusSessionService, bus, now });
const correlator = new Correlator({ incidents, items: itemRepository, tasks: taskStore, context: contextKeeper, model: assistantModel,
  matchJudgement: new MatchIncidentJudgement(), scopeJudgement: new AssessScopeJudgement(), corrections, decisions: decisionRepository, bus, now });
const taskSignals = new TaskSignalsService({ incidents, items: itemRepository });
```

Startup and shutdown:

- `const detachContext = contextKeeper.attach()` before the first item can arrive (the Correlator reads the waiting list and recent triage and decisions from it), then `contextKeeper.refresh()` once the board is loaded. Call `detachContext()` on shutdown.

Subscriptions on the bus:

- `ItemReceived` -> `correlator.correlate(item)` (the payload is a plain object; `correlate` accepts it).
- `ItemCorrelated` -> unless `result.attached && !result.changedPicture`: triage the item with its incident (`TriageService.triage(item, { incident })`), then `PriorityEngine.decide({ item, triage, supersedesId: result.supersedesId })` where `triage.severity` is raised to `result.severity` when that is more severe (the incident's assessed urgency is the floor; the incident's own item may read as a mere question). An attached item with `changedPicture` false stops here: no triage, no decision, no card, nothing that notifies.
- `ItemCorrelated` with `result.delegationId` -> K's `noticeReply({ item, result })` (K matches on `result.taskId` and the sender).
- `ItemCorrelated` with `result.knownIssue` -> E may `ReplyService.reply({ item, purpose: KnownIssue })`; E's policy decides, nothing is sent otherwise.
- A task reaching done (the board move or `AssistantTaskStore.complete`) -> `correlator.resolveForTask(taskId)`.
- `IncidentCorrected` needs nothing extra: a split already emits ItemCorrelated for the split item.

UI and calls (through `call('assistant', '<Service>.<method>', [args])`):

- `TaskSignalsService.forTask` `[taskId]`, `Correlator.split` `[{ itemId }]`, `Correlator.merge` `[{ intoIncidentId, fromIncidentId }]`, used by [TaskSignals](../../ui/widgets/TaskSignals.md).
- [HubTaskDetail](../../ui/widgets/HubTaskDetail.md) mounts TaskSignals in its `.hub-detail-signals` slot, right after the `dl.hub-detail-meta`: `new TaskSignals(slot, this._host).render(taskId)`. It hides itself for a task with no incident. To keep it current while the detail is open, call `render(taskId)` again on `assistant.IncidentUpdated` or `assistant.IncidentCorrected` for that task (optional; it reads fresh each time the detail opens).

Tables: `hub_assistant_incident_corrections` (declared in `manifest.js`). No settings, pages, routes or MCP tools are needed.
