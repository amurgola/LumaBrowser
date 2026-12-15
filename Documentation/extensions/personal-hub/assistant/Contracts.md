# Hub Focus Assistant: frozen contracts

`extensions/personal-hub/assistant/`

This page is the contract note of section 5 of the build spec
(`AssistantFeatureWriteup/hub-focus-assistant-spec.md`). Everything listed here
is frozen: the workstreams (A to K, then H for integration) code against these
names, shapes and events and nothing else. A change to anything frozen is a
change to this page first, agreed with every workstream that consumes it.

Nothing in `assistant/` is wired into the running Hub. The one exception is the
schema: `HubSchema.ensure` calls `AssistantSchema.ensure`, so the tables and
columns exist on every install. No service is constructed, no event is
emitted, nothing reaches the renderer, the tools, the routes or a device until
integration (H) wires it.

## Ground rules for every workstream

- One class per file, opening with a purpose comment; public methods
  orchestrate private steps; repositories only query; logic lives in services.
- Constructor injection: every service takes one object with its
  collaborators, `bus` (an [AssistantEventBus](events/AssistantEventBus.md))
  and `now` (a function returning a `Date`). Never read the clock directly.
- Times are ISO strings in UTC. Ids come from `core/database/RecordId`.
- Models are immutable: build with `Model.from(fields)`, change with
  `model.with(changes)`, send with `toJSON()`. Enum fields refuse unknown
  values.
- A workstream writes only to its own tables (see Tables). It may read any
  assistant repository.
- P8: no real person, company or address in shipped code or in `tests/`.
  Product defaults ship as data; a user's answers live in their profile file.
- No SQL `ON CONFLICT ... DO UPDATE SET` (the DatabaseService table scan reads
  the word after `UPDATE`, `FROM`, `INTO` or `JOIN` as a table name); write an
  UPDATE, then an INSERT when nothing changed. No column name ends in one of
  those words.

## What is frozen

### Models

One file each under `models/`. The base is
[AssistantRecord](models/AssistantRecord.md) (field kinds, validation,
`from`, `fromList`, `with`, `toJSON`); enums extend
[Enumeration](models/Enumeration.md) (`has`, `require`, `requireList`).

| Model | What it is | Spec name |
|---|---|---|
| [InboundItem](models/InboundItem.md) | one thing that arrived, from any source | InboundItem |
| [Incident](models/Incident.md), [IncidentAttachment](models/IncidentAttachment.md) | one problem and each item attached with its reassessment | Incident |
| [CorrelationResult](models/CorrelationResult.md) | what correlation did with one item (J added the optional `severity`, `supersedesId`, `delegationId`, `knownIssue`) | addition |
| [TriageResult](models/TriageResult.md), [Evidence](models/Evidence.md) | triage's reading and what backs it | TriageResult |
| [PriorityDecision](models/PriorityDecision.md) | the outcome, the rulings behind it, the facts it was decided on | PriorityDecision |
| [Ruling](models/Ruling.md), [RulingConditions](models/RulingConditions.md), [RulingFacts](models/RulingFacts.md) | the rubric as data and the facts it is matched against | Ruling |
| [Contact](models/Contact.md) | a Hub contact as the engine sees it, with the one priority flag | Contact |
| [FocusSession](models/FocusSession.md), [FocusInterval](models/FocusInterval.md) | one session and its planned intervals | FocusSession |
| [HubTask](models/HubTask.md) | a board task as the assistant sees it | HubTask |
| [DebriefItem](models/DebriefItem.md) | one held item | DebriefItem |
| [ReplyPolicy](models/ReplyPolicy.md), [SentReply](models/SentReply.md) | what may be said to one person, and what was | ReplyPolicy |
| [WorkLogEntry](models/WorkLogEntry.md) | one entry of the work log | TimelineEvent (renamed) |
| [Delegation](models/Delegation.md) | work handed to someone | Delegation |
| [AssistantContext](models/AssistantContext.md), [RecentItem](models/RecentItem.md), [BacklogEntry](models/BacklogEntry.md) | the working memory | AssistantContext |
| [WorkHours](models/WorkHours.md), [WorkDay](models/WorkDay.md) | the user's week | WorkHours |
| [AssistantSettings](models/AssistantSettings.md) | per-user settings over product defaults | AssistantSettings |
| [RulingRequest](models/RulingRequest.md), [CardAction](models/CardAction.md), [CardInput](models/CardInput.md) | a question the assistant cannot proceed without | addition |
| [StageCard](models/StageCard.md), [StageSnapshot](models/StageSnapshot.md) | the one card contract and what the screen shows | addition |
| [Digest](models/Digest.md), [DigestEntry](models/DigestEntry.md) | a quiet digest for one slot (F added the optional `contextName`, `contextColor` on DigestEntry; integration added the optional `threadId`, the item's conversation) | addition |
| [SignalReport](models/SignalReport.md), [SignalReporter](models/SignalReporter.md), [SignalSourceTag](models/SignalSourceTag.md), [SourceKey](models/SourceKey.md) | machine signals and their sources | addition |
| [CheckResult](models/CheckResult.md), [CheckRegistration](models/CheckRegistration.md) | one run of a check, and its schedule | addition |
| [DeviceRegistration](models/DeviceRegistration.md), [PushMessage](models/PushMessage.md) | devices and what is pushed to them | addition |
| [RecurringTask](models/RecurringTask.md) | a monthly task plan | addition |
| [AssistantProfile](models/AssistantProfile.md), [ProfilePerson](models/ProfilePerson.md) | a user's profile file | addition |

### Enums

Values are PascalCase strings; constants are UPPER_SNAKE
(`Severity.CONFIRMED_OUTAGE === 'ConfirmedOutage'`). Ordered enums say so.

| Enum | Values |
|---|---|
| [SourceKind](models/SourceKind.md) | Person, Monitor, ScheduledTask, Platform |
| [Severity](models/Severity.md) (rank order) | ConfirmedOutage, SuspectedOutage, Degraded, ImmediateRequest, DeadlineRequest, OpenRequest, Question, Informational, Spam |
| [MessageKind](models/MessageKind.md) | Problem, Request, Question, Idea, Social, Update |
| [WhoIsNeeded](models/WhoIsNeeded.md) | User, Other, Unclear |
| [TimeWindow](models/TimeWindow.md) | WorkHours, AfterHours, Weekend |
| [FocusState](models/FocusState.md) | Working, Break, Idle |
| [FocusSessionState](models/FocusSessionState.md) | Working, Break, Ended, Skipped |
| [IntervalKind](models/IntervalKind.md) | Work, Break |
| [BoundaryKind](models/BoundaryKind.md) | End, Skip, Idle |
| [DecisionOutcome](models/DecisionOutcome.md) | Interrupt, Digest, Debrief, Park, Drop |
| [FirstAction](models/FirstAction.md) | Delegate, Handle |
| [RulingOrigin](models/RulingOrigin.md) (precedence order) | Correction, User, Profile, Default |
| [CorrectionDirection](models/CorrectionDirection.md) | ShouldHaveInterrupted, ShouldHaveWaited |
| [IncidentState](models/IncidentState.md) | Suspected, Confirmed, Resolved |
| [DelegationMode](models/DelegationMode.md) | WatchOnly, ReachOut |
| [DelegationState](models/DelegationState.md) | Waiting, Answered, Overdue, Done |
| [DebriefKind](models/DebriefKind.md) | Classify, Confirm, Inform |
| [DebriefAction](models/DebriefAction.md) | MakeTask, MarkImportant, Dismiss, BlockSender, Delegate |
| [DebriefState](models/DebriefState.md) | Held, Shown, Answered, Digested, Superseded (addition: a later decision replaced the one that held it) |
| [ReplyMode](models/ReplyMode.md) | Silent, AskForDetail, Acknowledge, FullReply |
| [ReplyChannel](models/ReplyChannel.md) | SameThread, Email, Text |
| [ReplyPurpose](models/ReplyPurpose.md) | Hold, AskForDetail, Acknowledge, FullReply, Handoff, KnownIssue |
| [ReplyStatus](models/ReplyStatus.md) | Sent, Failed |
| [ReplyBlockReason](models/ReplyBlockReason.md) | NoContact, NoPolicy, NotTold, Silent, NotAllowedByMode, NoChannel, SendFailed; added by E: RepliesOff, NotAPerson, AlreadyReplied, NoText, NoDisclosure |
| [WorkLogKind](models/WorkLogKind.md) | SessionStarted, SessionEnded, SessionSkipped, SessionNote, Interrupt, ReplySent, Delegated, DelegationAnswered, DelegationOverdue, TaskCreated, TaskParked, TaskResurfaced, TaskDone, IncidentOpened, IncidentResolved, DigestDelivered |
| [TaskOrigin](models/TaskOrigin.md) | Board, Hub, Incident, Item, Recurring, Session |
| [TaskState](models/TaskState.md) | Open, Parked, Waiting, Done |
| [PrioritySource](models/PrioritySource.md) | Unset, User, Inferred |
| [RulingRequestKind](models/RulingRequestKind.md) | ReplyPermission, CheckBackTime, OverdueDelegation, ResurfacedTask, SourceTag, CorrelationCheck, Collision |
| [RequestState](models/RequestState.md) | Open, Answered, Withdrawn |
| [Delivery](models/Delivery.md) | Now, Boundary |
| [StageCardKind](models/StageCardKind.md) (show order) | Interrupt, OverdueDelegation, Ruling, ResurfacedTask, Delegation, Debrief, EndNote, NextTask |
| [StageState](models/StageState.md) | Idle, Working, Break, Interrupted, Ruling, EndNote, Debrief, NextTask |
| [CardState](models/CardState.md) | Queued, Showing, Resolved, Withdrawn |
| [CardProducer](models/CardProducer.md) | Priority, Triage, Focus, Debrief, Reply, Pulse, Worklog, Signals, Correlation, Delegation |
| [CardInputKind](models/CardInputKind.md) | Time, Duration, Text, Choice |
| [Sound](models/Sound.md) | BreakIn, Ruling, Interval, None |
| [DigestState](models/DigestState.md) | Pending, Delivered, Empty |
| [CheckStatus](models/CheckStatus.md) | Healthy, Failing, Error |
| [EvidenceKind](models/EvidenceKind.md) | Investigation, Report, Message, Note |
| [DeviceDeliveryMode](models/DeviceDeliveryMode.md) | DeliverAll, HubDecides |
| [SignalNature](models/SignalNature.md) | State, Events |
| [PushKind](models/PushKind.md) | Digest, Interrupt |
| [JudgementKind](judgement/JudgementKind.md) | ClassifyItem (B), MatchIncident (J), AssessScope (J), RankHeld (D), InferContactPriority (A), RankBacklog (F) |

### Events

One bus, [AssistantEventBus](events/AssistantEventBus.md); the names and
required payload keys are in [AssistantEvents](events/AssistantEvents.md).
`emit` refuses an unknown name or a missing key, turns models into plain
objects, and calls subscribers synchronously in subscription order. A
subscriber that throws, or whose promise rejects, goes to `onError` and never
stops the others. Payloads may carry more keys than listed.

The spec's eighteen:

| Event | Payload | Emitted by |
|---|---|---|
| ItemReceived | `item` | I (ItemIntake) |
| ItemCorrelated | `result` (CorrelationResult) | J |
| IncidentOpened | `incident`, `itemId` | J |
| IncidentUpdated | `incident`, `attachment` | J |
| IncidentResolved | `incident` | J |
| ItemTriaged | `triage`, `item` | B |
| DecisionMade | `decision`, `item` | A |
| FocusStarted | `session` | C |
| FocusEnded | `session` | C |
| FocusSkipped | `session` | C |
| DebriefAnswered | `debriefItem`, `answer` (DebriefAction) | D |
| ReplySent | `reply` (SentReply) | E |
| TaskParked | `task` | G (AssistantTaskStore) |
| TaskResurfaced | `task` | G (AssistantTaskStore) |
| TaskDelegated | `delegation` | K |
| DelegationAnswered | `delegation`, `itemId` | K |
| DelegationOverdue | `delegation` | K |
| DigestDue | `slotAt` | F |

The additions:

| Event | Payload | Emitted by |
|---|---|---|
| RulingRequested | `request` | D (RulingRequestService) |
| RulingAnswered | `request` | D (RulingRequestService) |
| CardQueued | `card` | C (StageService) |
| CardResolved | `card`, `actionId`, `input`, `withdrawn` | C (StageService) |
| StageChanged | `state`, `card`, `sound` (C adds `soundId`) | C (StageService) |
| BoundaryReached | `kind` (BoundaryKind), `session` | C (FocusSessionService) |
| FocusIntervalEnded | `session`, `interval`, `sound` (always Interval; C adds `soundId`) | C (FocusSessionService) |
| DecisionCorrected | `decision`, `ruling` | A |
| ContactPriorityChanged | `contact` | A |
| ItemHeld | `debriefItem` | D |
| ReplyBlocked | `contactId`, `itemId`, `reason` | E |
| DelegationClosed | `delegation` | K |
| TaskCreated | `task` | G (AssistantTaskStore) |
| TaskCompleted | `task` | G (AssistantTaskStore: `complete`, and `noticeDone` for a move into the done column on the board or by a tracker sync) |
| DigestDelivered | `digest` | F |
| BacklogRanked | `backlog` (BacklogEntry list) | F |
| SignalReported | `report`, `item` (and `repeated`, I's addition) | I |
| SourceTagged | `tag` | I |
| IncidentCorrected | `kind` (split or merge), `incidentIds`, `itemIds` | J |

### Interfaces

Each interface is the class in its owner's folder: the JSDoc contract at the top (methods, arguments, return shapes, events, what it must never do), then the class with its constructor and methods that throw `Not implemented: <letter>` until the owner fills them in.

| Service | File | Fake | Contract helper | Workstream |
|---|---|---|---|---|
| [PriorityEngine](priority/PriorityEngine.md) | `priority/PriorityEngine.js` | `FakePriorityEngine` | `PriorityEngineContract` | A |
| [ContactPriorityService](priority/ContactPriorityService.md) | `priority/ContactPriorityService.js` | `FakeContactPriorityService` | `ContactPriorityServiceContract` | A |
| [ProfileImporter](priority/ProfileImporter.md) | `priority/ProfileImporter.js` | `FakeProfileImporter` | `ProfileImporterContract` | A |
| [TriageService](triage/TriageService.md) | `triage/TriageService.js` | `FakeTriageService` | `TriageServiceContract` | B |
| [Investigator](triage/Investigator.md) (base) | `triage/Investigator.js` | `FakeInvestigator` | `InvestigatorContract` | B |
| [FocusSessionService](focus/FocusSessionService.md) | `focus/FocusSessionService.js` | `FakeFocusSessionService` | `FocusSessionServiceContract` | C |
| [StageService](focus/StageService.md) | `focus/StageService.js` | `FakeStageService` | `StageServiceContract` | C |
| [DebriefService](debrief/DebriefService.md) | `debrief/DebriefService.js` | `FakeDebriefService` | `DebriefServiceContract` | D |
| [RulingRequestService](debrief/RulingRequestService.md) | `debrief/RulingRequestService.js` | `FakeRulingRequestService` | `RulingRequestServiceContract` | D |
| [DebriefInput](debrief/DebriefInput.md) (base) | `debrief/DebriefInput.js` | `FakeDebriefInput` | `DebriefInputContract` | D |
| [ReplyService](reply/ReplyService.md) | `reply/ReplyService.js` | `FakeReplyService` | `ReplyServiceContract` | E |
| [ReplySender](reply/ReplySender.md) | `reply/ReplySender.js` | `FakeReplySender` | `ReplySenderContract` | E |
| [ChannelAdapter](reply/ChannelAdapter.md) (base) | `reply/ChannelAdapter.js` | `FakeChannelAdapter` | `ChannelAdapterContract` | E |
| [PulseService](pulse/PulseService.md) | `pulse/PulseService.js` | `FakePulseService` | `PulseServiceContract` | F |
| [DigestService](pulse/DigestService.md) | `pulse/DigestService.js` | `FakeDigestService` | `DigestServiceContract` | F |
| [BacklogRanker](pulse/BacklogRanker.md) | `pulse/BacklogRanker.js` | `FakeBacklogRanker` | `BacklogRankerContract` | F |
| [DevicePush](pulse/DevicePush.md) | `pulse/DevicePush.js` | `FakeDevicePush` | `DevicePushContract` | F |
| [WorkLogService](worklog/WorkLogService.md) | `worklog/WorkLogService.js` | `FakeWorkLogService` | `WorkLogServiceContract` | G |
| [AssistantTaskStore](worklog/AssistantTaskStore.md) | `worklog/AssistantTaskStore.js` | `FakeAssistantTaskStore` | `AssistantTaskStoreContract` | G |
| [ItemIntake](signals/ItemIntake.md) | `signals/ItemIntake.js` | `FakeItemIntake` | `ItemIntakeContract` | I |
| [SignalIntake](signals/SignalIntake.md) | `signals/SignalIntake.js` | `FakeSignalIntake` | `SignalIntakeContract` | I |
| [SourceTagger](signals/SourceTagger.md) | `signals/SourceTagger.js` | `FakeSourceTagger` | `SourceTaggerContract` | I |
| [ReporterRegistry](signals/ReporterRegistry.md) | `signals/ReporterRegistry.js` | `FakeReporterRegistry` | `ReporterRegistryContract` | I |
| [Check](signals/Check.md) (base) | `signals/Check.js` | `FakeCheck` | `CheckContract` | I |
| [CheckScheduler](signals/CheckScheduler.md) | `signals/CheckScheduler.js` | `FakeCheckScheduler` | `CheckSchedulerContract` | I |
| [Correlator](correlation/Correlator.md) | `correlation/Correlator.js` | `FakeCorrelator` | `CorrelatorContract` | J |
| [AssistantContextKeeper](correlation/AssistantContextKeeper.md) | `correlation/AssistantContextKeeper.js` | `FakeAssistantContextKeeper` | `AssistantContextKeeperContract` | J |
| [DelegationService](delegation/DelegationService.md) | `delegation/DelegationService.js` | `FakeDelegationService` | `DelegationServiceContract` | K |
| [AssistantModel](judgement/AssistantModel.md) | `judgement/AssistantModel.js` | `FakeAssistantModel` | `AssistantModelContract` | shared (done) |

Shared pieces that are already implemented and tested:
[AssistantModel](judgement/AssistantModel.md) with
[Judgement](judgement/Judgement.md) and [JudgementKind](judgement/JudgementKind.md),
[TimeWindows](time/TimeWindows.md), the event bus,
[DefaultRulings](priority/DefaultRulings.md), every repository, the settings
repository and the schema.

### Tables

[AssistantSchema](AssistantSchema.md) creates them; each is declared in
`manifest.js` under `core:database`. Repositories are thin (queries only) and
sit in the owner's folder; [AssistantTable](AssistantTable.md) is their base.
Only the owner writes; anyone may read.

| Table | Owner | Repository |
|---|---|---|
| `hub_assistant_items` | I | [InboundItemRepository](signals/InboundItemRepository.md) |
| `hub_assistant_incidents`, `hub_assistant_incident_items` | J | [IncidentRepository](correlation/IncidentRepository.md) |
| `hub_assistant_incident_corrections` (J's addition) | J | [IncidentCorrectionRepository](correlation/IncidentCorrectionRepository.md) |
| `hub_assistant_triage` | B | [TriageRepository](triage/TriageRepository.md) |
| `hub_assistant_decisions` | A | [DecisionRepository](priority/DecisionRepository.md) |
| `hub_assistant_rulings` | A | [RulingRepository](priority/RulingRepository.md) |
| `hub_assistant_focus_sessions` | C | [FocusSessionRepository](focus/FocusSessionRepository.md) |
| `hub_assistant_cards` | C | [StageCardRepository](focus/StageCardRepository.md) |
| `hub_assistant_debrief` | D | [DebriefRepository](debrief/DebriefRepository.md) |
| `hub_assistant_ruling_requests` | D | [RulingRequestRepository](debrief/RulingRequestRepository.md) |
| `hub_assistant_reply_policies` | E | [ReplyPolicyRepository](reply/ReplyPolicyRepository.md) |
| `hub_assistant_replies` | E | [SentReplyRepository](reply/SentReplyRepository.md) |
| `hub_assistant_delegations` | K | [DelegationRepository](delegation/DelegationRepository.md) |
| `hub_assistant_handoff_people` (round 2 addition) | K | [HandOffPeopleRepository](delegation/HandOffPeopleRepository.md) |
| `hub_assistant_worklog` | G | [WorkLogRepository](worklog/WorkLogRepository.md) |
| `hub_assistant_source_tags` | I | [SignalSourceTagRepository](signals/SignalSourceTagRepository.md) |
| `hub_assistant_reporters` | I | [SignalReporterRepository](signals/SignalReporterRepository.md) |
| `hub_assistant_reports` | I | [SignalReportRepository](signals/SignalReportRepository.md) |
| `hub_assistant_checks` | I | [CheckRegistrationRepository](signals/CheckRegistrationRepository.md) |
| `hub_assistant_digests` | F | [DigestRepository](pulse/DigestRepository.md) |
| `hub_assistant_devices` | F | [DeviceRegistrationRepository](pulse/DeviceRegistrationRepository.md) |
| `hub_assistant_recurring` | F | [RecurringTaskRepository](pulse/RecurringTaskRepository.md) |
| `hub_contacts`: `is_priority`, `priority_source`, `priority_reason`, `priority_set_at` | A | [ContactPriorityRepository](priority/ContactPriorityRepository.md) |
| `hub_tasks`: `context_id`, `origin`, `assistant_state`, `resurface_at`, `parked_reason` | G | [AssistantTaskRepository](worklog/AssistantTaskRepository.md) |

Settings live in the extension's key/value store under `assistant.settings`
([AssistantSettingsRepository](AssistantSettingsRepository.md)); a missing or
broken value reads as the product defaults.

## Additions to the spec, and why

- **RulingRequest** with RulingRequested and RulingAnswered: every question the
  assistant cannot proceed without (may I reply to this person, when should
  this come back, an overdue hand-off, a resurfaced task, is this source a
  machine, was this split right, settle this collision) goes through one
  service, D's [RulingRequestService](debrief/RulingRequestService.md), so P4
  (batched, capped, one-tap) is enforced in one place and the same open
  question is never asked twice (`dedupeKey`, `settled`).
- **StageCard** and **StageService**: P14 needs one screen with one card
  contract. Producers only make cards and act on CardResolved; C draws them
  and owns the state machine. The one-tap correction rides on any card that
  carries a decision.
- **Digest**, **SignalSourceTag**, **SignalReport**, **SignalReporter**,
  **CheckResult**, **CheckRegistration**: F and I needed shapes the spec did
  not name. A source tag can never be a Person.
- **AssistantModel** with **Judgement** and **JudgementKind**: one door to the
  `personal-hub.assistant` LLM slot. Every judgement has a deterministic rules
  fallback, so the assistant works with no model at all; `FakeAssistantModel`
  scripts answers per kind.
- **DevicePush**, **ChannelAdapter** with **ReplySender**, **Investigator**,
  **Check**, **AssistantTaskStore**, **DebriefInput**: the abstractions that
  let a workstream add a channel, an investigator, a check, a task backend or
  a voice input without touching the others.
- **TimeWindows**: the clock reading A and F share (which window a moment is
  in by the user's WorkHours and zone, the next digest slot).
- **Severity** gained `Degraded` (a confirmed partial problem, R11) and
  `ImmediateRequest` (needs the user now, R15); **MessageKind** is a second
  dimension (an idea or small talk is told apart from a request, R2a, R14).
- **RulingConditions** gained `needsDetail` (R1), `whoIsNeeded` (R13, P13) and
  `sourceKinds`, beside the spec's context, person, severity, time window and
  focus state, plus `personIsPriority` for "any priority contact".
- A ruling may set only a **first action** (Delegate or Handle) with no
  outcome (R12, R13): outcome and first action are picked independently.
- **DeviceDeliveryMode** on AssistantSettings (decided by the user): see the
  seams below.
- **WorkLogEntry** instead of TimelineEvent: the Hub already has a person and
  context timeline (`timeline/TimelineService`).
- **HubTask.sourceId** (added by G, optional, null for a Hub-only task): the
  tracker source a synced task came from, so the store can read a board
  task's context from its source and a later sync-back can tell tracker tasks
  apart. **TaskResurfaced** also carries `parkedUntil` (an extra payload key,
  the time the task was parked until).
- **RulingRequest.dismissable**, **RulingRequest.cardId** and
  **DebriefItem.cardId** (workstream D, columns `dismissable` (default true)
  and `card_id` on `hub_assistant_ruling_requests`, and `card_id` on
  `hub_assistant_debrief`): a request that may not be put off (a
  resurfaced task) says so, and its card offers no "Not now"; the live card's
  id (of a ruling request or a held item) is stored so it can be withdrawn
  after a restart. D's
  **RulingRequestService.atBoundary({ kind })** is part of its contract
  (integration calls it on BoundaryReached before the debrief; the fake and
  the contract helper have it). DebriefAnswered also carries `item` and
  `decision`. The RankHeld input also carries `contextOrder`.
- **SignalNature** and **InboundItem.signalNature** (workstream B; I fills it
  in at intake from the source tag): a machine message either states a
  system's condition (State: an uptime or platform alert, a check reporting
  in) or is one event (Events: an exception feed, a development log). A
  machine item proves an outage only with an outage-level `severityClaim` or
  nature State; an Events item, or one with no nature and no claim, is read
  at most as Degraded, never needs detail, and is confirmed only like anything
  else (an investigator or a confirmed incident). Whether many events mean
  wider scope is J's AssessScope, never a count.
- **AssistantSettings.investigators** (workstream B, default empty): the
  user's MCP investigators as data ([McpInvestigatorConfig](triage/McpInvestigatorConfig.md)),
  so a connector, its tool and how its answer reads are configuration, never
  code (P8). ItemTriaged also carries `supersededId` (the result a re-triage
  replaces, null on a first triage). The ClassifyItem input also carries
  `followUp`, `previous` and `people`. TriageService takes two optional
  collaborators beyond its frozen ones: `people(item)` and
  `investigationTimeoutMs`.
- **Delegation.handoffBlocked**, **Delegation.returnNow** and
  **Delegation.cardId** (workstream K, columns `handoff_blocked`,
  `return_now` (default 0) and `card_id` on `hub_assistant_delegations`): a
  reach-out the reply layer would not send is kept as WatchOnly with the
  reason, so the user is told what was not sent and why; "let me know
  immediately" in a hand-off makes an overdue one break in; the live card's
  id is stored so a change made elsewhere can withdraw it.
  **AssistantSettings.handoffLine** (K, default "Could you look at this and
  tell me when it is done? {task}") with `handoff(taskTitle)`: the ready
  hand-off line in the user's wording (R12).
  **AssistantSettings.knownIssueLine** (section 9 fixes, default "This
  problem has already been reported, so it is known.") with `knownIssue()`:
  the wording of the KnownIssue reply, sent after the disclosure line and
  through every reply gate. DelegationService takes five
  collaborators beyond its frozen ones (`triage`, `items`, `requests`,
  `contacts`, `settings`) and adds `requestHandOff`, `fromSentence`,
  `handleRulingAnswered`, `confirmDone`, `listWaitingOn` and `draftFor`
  (see its Wiring). Round 2 (after the first real loop): hand-offs offer
  only the contacts the user marked, of any kind (`hub_assistant_handoff_people`, K's
  table; DelegationService takes one more collaborator, `marks`, and adds
  `handOffPeople`, `setHandOffs` (everyday tier) and `contactsMerged`;
  `draftFor` adds `others` and a `label` per person); the person card takes a typed name,
  and a name nobody goes by can be added as a new person (the Hub's
  `ContactService.create`, beyond its frozen surface); "Keep it
  myself" on a new hand-off answers `{ keptTaskId }` and integration offers
  that task through `PulseService.offerNextTask({ preferTaskId })` (an
  optional argument beyond the contract) whenever no session is working.
- **ItemHeld**, **ReplyBlocked**, **DelegationClosed**, **TaskCreated**,
  **DigestDelivered**, **BacklogRanked**, **SourceTagged**,
  **IncidentCorrected**, **ContactPriorityChanged**, **DecisionCorrected**,
  **BoundaryReached**, **FocusIntervalEnded**, **CardQueued**,
  **CardResolved**, **StageChanged**: what the work log (G), the stage (C)
  and integration need to see that the spec's eighteen do not carry.

- **J's additions** (made while building J): CorrelationResult gained the optional `severity`, `supersedesId`,
  `delegationId` and `knownIssue`; the Correlator takes one more collaborator, `corrections`
  (IncidentCorrectionRepository over J's new table `hub_assistant_incident_corrections`), where split and merge
  corrections are remembered, and an optional `decisions` (A's DecisionRepository), read for the decision a
  re-decision supersedes when the incident is older than the context's recent window. See
  [Correlator](correlation/Correlator.md).
- **I's additions** (made while building signal ingestion; every one optional,
  columns only, no new table). **InboundItem** gained `conversation`, `host`,
  `partition` (where the notification was read), `severityClaim` (what the
  source itself claims: a report's claim, or a State source's words; never an
  Events source's) and `evidence` (a report's evidence, or one Report entry
  for a tagged source's message), and I fills B's `signalNature` (the tag's
  nature; State for reports and checks). **SignalSourceTag.signalNature**
  (default by kind: Monitor Events, Platform and ScheduledTask State; an older
  row with none reads as that default) is asked in the SourceTag ruling
  request as one question with a pre-selected answer ("Alerts when something
  is down", "A feed of errors or log lines", "Notices from a platform or
  provider", "No, a person"). **SignalReport** gained `lastReceivedAt` and
  `repeats`: a report that repeats an earlier one (same reporter, system and
  title template, claim no worse, within 30 minutes, or while a check keeps
  failing) is folded into it, SignalReported carrying `repeated: true`, with
  no new item. **CheckRegistration.failingSince**: when the current failures
  began. **AssistantSettings.checks** (default empty): the user's checks as
  data, built by [CheckCatalog](signals/CheckCatalog.md). Beyond the frozen
  methods: `ItemIntake.fromReport(report, { senderName })` and
  `refreshFromReport`, `SignalIntake.injectRecovery` (a check healthy again
  after a failure files an Informational "recovered" report: the one place a
  healthy result is injected) and `lastRejection`, `SourceTagger.reasonsFor`
  and `handleRuling` (RulingAnswered for its own SourceTag requests),
  `CheckScheduler.load`, `start`, `stop`, and for the settings section
  `kinds`, `entries`, `save` and `remove` (CheckScheduler takes one more
  collaborator, `settings`, the AssistantSettingsRepository; a check kind
  declares `static LABEL` and `static FIELDS` as data), the repositories' `fromSource` and
  `latestAbout`. Report errors carry code `UNREGISTERED` (401) or `INVALID`
  (400). How integration wires it all: the Wiring of
  [SignalIntake](signals/SignalIntake.md).
- **The reply layer's additions** (workstream E). **AssistantSettings.repliesEnabled**
  (default false): the master switch; until the user turns it on nothing is
  sent to anyone and no reply permission is asked. **ReplyBlockReason** gained
  `RepliesOff` (the switch), `NotAPerson` (a machine source, or the
  assistant's own words coming back), `AlreadyReplied` (the same item and
  purpose again, or a hold to someone answering a hold), `NoText` (a purpose
  with no standard wording and no text) and `NoDisclosure` (the assistant
  name does not say plainly that it is an AI, or the line leaves it out).
  `ReplyBlocked` also carries `error` and `replyId` for a SendFailed.
  **ReplyService** also has `handleRuling(request)` (RulingAnswered for a
  ReplyPermission request it asked), `contactsMerged(intoId, fromId)` (the
  stricter policy wins on a merge), `personPage(contactId)` and
  `setRepliesEnabled(on)` (the person's page); its constructor takes an
  optional `channels` (ContactChannels). **SentReplyRepository.sentSince**
  (`contactId, since, purposes`) is the query correlation (J) reads to tie an
  answer to the item a hold was about. The ladder of modes is data in
  [ReplyLadder](reply/ReplyLadder.md). See [ReplyService](reply/ReplyService.md).
- **The priority engine's additions** (workstream A). **PriorityDecision**
  gained `contactId`, `contextId` and `messageKind` (optional; columns
  `contact_id`, `context_id`, `message_kind` on `hub_assistant_decisions`,
  with ALTERs for older tables): the facts a correction is scoped to.
  **PriorityEngine**'s constructor takes an optional `contexts` (the Hub's
  ContextService) for the context order and names; `explain()` also returns
  `why` (the reason in plain words). **ProfileImporter.plan** adds plain
  words per person and ruling, `settings` and `recurringTasks`; **plan**
  and **apply** take an optional second argument `{ people: { personKey:
  contactId } }`, the contacts the user chose for people the file could
  not settle (a chosen person counts as found; nothing is chosen for the
  user); **ProfileImporter.apply** adds `prioritySet`, `priorityKept` and
  `rulingsKept`. A new UI door service, [RubricService](priority/RubricService.md)
  (`list`, `choices`, `setEnabled`, `setOutcome`, `remove`, `add`), and
  [PriorityOrder](priority/PriorityOrder.md) (severity, then context order,
  then priority, then age; no context ranks last) for every list that ranks
  items. See [PriorityEngine](priority/PriorityEngine.md#wiring).
- **The end of a session** (round 2, after the first real loop). The end note
  of a session on a board task asks how the task stands, in one answer with
  the note: `finish`, `complete`, `handOff`, `move` ([EndNoteCard](focus/EndNoteCard.md)),
  each carrying the typed note as the input; `move` asks where with
  [SessionMoveCard](focus/SessionMoveCard.md). Producer `Focus` cards are
  routed to [SessionEndAnswer](focus/SessionEndAnswer.md). **AssistantTaskStore**
  gained `listColumns()`, `moveTo(taskId, columnKey, { status? })` (as a drag;
  a move into done counts as completed; `needsStatus` passed back) and
  `addNote(taskId, text)` (the session note: a comment on a tracker task, a
  Hub note on a local one), `statusesOf(taskId)` and `setStatus(taskId,
  status)` (Completed on a tracker task asks which status it should have,
  defaulting to the one it has); the fake has them too.
  **StageService**'s constructor takes an optional `taskTitle(taskId)`. On
  the board, a task message with direction `note` is a Hub-only note that is
  never pushed to a tracker ([BoardService](../board/BoardService.md)`.addNote`).
- **Reading what arrives** (round 2, R1, after the first real loop). Every
  addition optional. **InboundItem.sourceReadAt** (time, column
  `source_read_at`): when the message was read at its source by
  [SourceReader](signals/SourceReader.md) (a person's mail always, any other
  conversation only when its notification carried no text); its `content` is
  then the notification's line followed by what was read. **DebriefItem.coveredBy**
  (column `covered_by`): the held entry of the same conversation that stands
  for this one; a covered entry is Superseded ([DebriefService](debrief/DebriefService.md)
  keeps one held entry per conversation: the most severe, the newest among
  equals). `ItemIntake.fromNotification` also gives null for the same
  person's message seen through another channel (same sender name and
  conversation within 10 minutes). **SpokenTitle** titles a mail by its
  subject when its notification only says it arrived. MatchIncident's
  `isProblem` is true only for something broken, failing or unavailable in a
  system the user works on (a vendor's bill or failed-payment notice is not).
  New services: SourceReader and [HeldSourceCatchUp](signals/HeldSourceCatchUp.md)
  (run once at start). New repository methods:
  `InboundItemRepository.inConversationSince`, `DebriefRepository.openForItems`,
  `coveredBy`, `markCovered`. The Hub gained `HubService.readsMail(threadId)`
  and the assistant's `hub` parts `readSource` and `readsMail`.

## The decision flow (section 4)

1. An item arrives. A notification becomes an InboundItem through I's
   `ItemIntake.fromNotification` (a tagged source makes it a machine item); a
   report through `SignalIntake.report` (registered reporters only) or a
   failing check through `CheckScheduler`. ItemReceived.
2. J's `Correlator.correlate(item)` compares it with what is open before
   triage. Attached to an open incident without changing the picture: it
   stops here (no new decision, no notification). Attached and the picture
   changed (wider scope or worse severity, never "more signals"): the
   incident's item goes back through triage and the engine with
   `supersedesId`. A new problem: one incident and one task (G's store). A
   plain item: carries on. ItemCorrelated always.
3. B's `TriageService.triage(item)` classifies (ClassifyItem judgement, rules
   without a model), runs the investigators that apply, raises a suspected
   outage to confirmed only on evidence, and marks `needsDetail` and
   `whoIsNeeded`. ItemTriaged. When `needsDetail`, E's
   `ReplyService.reply({ purpose: AskForDetail })` asks the sender (only
   within the person's policy), then B's `markAsked`.
4. A's `PriorityEngine.decide({ item, triage })` builds RulingFacts (context,
   sender, the sender's priority flag, severity, message kind, time window
   from TimeWindows over WorkHours, focus state, source kind, needsDetail,
   whoIsNeeded) and calls `Ruling.pick` over the enabled rulings (profile,
   user, corrections and the defaults). The most specific matching ruling
   with an outcome sets the outcome; the most specific with a first action
   sets the first action. Nothing matched: Drop for Spam, else Debrief. A
   Debrief while no session runs becomes Digest. DecisionMade.
5. The outcome:
   - **Interrupt**: A enqueues one StageCard (Interrupt, Now, BreakIn,
     correction, the first action as the primary action); integration calls
     F's `pushInterrupt` so registered devices get it too.
   - **Debrief**: D's `hold` (ItemHeld). At the next boundary D shows at most
     `debriefCap`, ranked (RankHeld); the rest carry forward.
   - **Digest**: F's DigestService picks up Digest decisions at the next slot.
   - **Park**: G's `park(taskId, { resurfaceAt })`; F's tick resurfaces it and
     asks (ResurfacedTask ruling request) for an answer or a new time.
   - **Drop**: nothing further (the decision is recorded and shown in the
     work log).
   - A **Delegate** first action puts delegate first on the card; picking it
     calls K's `delegate` with a check-back time (suggested by severity,
     accepted or changed through a CheckBackTime request).
6. The focus loop: C's `start` (FocusStarted), intervals (FocusIntervalEnded,
   the softer Interval cue once, never a boundary and never a change of
   state), `end` or `skip`
   (FocusEnded or FocusSkipped, then BoundaryReached). On BoundaryReached the
   producers enqueue their boundary cards (D's debrief, waiting ruling
   requests, F's next task), then C's `atBoundary` shows them one at a time.
   An empty debrief is skipped.
7. F's pulse ticks on its own clock: resurfaces parked tasks, checks overdue
   hand-offs (K), emits DigestDue at each slot and delivers the digest,
   creates recurring tasks, ranks the backlog (BacklogRanked).

Who listens to what (integration wires these on the one bus):

| Event | Listener |
|---|---|
| ItemReceived | `SourceReader.read` first when it wants the item (outside the correlation queue), then J `correlate`; J's context keeper |
| ItemCorrelated | B `triage` (unless attached without a change; the triage severity raised to `result.severity`, the decision with `result.supersedesId`); K `noticeReply` (`result.delegationId`); E `reply` with KnownIssue when `result.knownIssue` (policy decides) |
| ItemTriaged | A `decide`; E `reply` when `needsDetail` |
| DecisionMade (Debrief) | D `hold` |
| DecisionMade (Park) | G `park` |
| DecisionMade (with `supersedesId`) | the replaced decision is dead everywhere: D `withdrawSuperseded` (its held entry and card), its live cards withdrawn, a replaced Park's task resurfaced unless the new one parks; F's digest and D's queue also skip any decision `DecisionRepository.isSuperseded` reports |
| CardResolved | the producer's `handleCard` (by `card.producer`); A `handleCard` for the correction actions |
| BoundaryReached | D `RulingRequestService.atBoundary`, then D `DebriefService.atBoundary` (awaited), F `offerNextTask`, then C `atBoundary` |
| DebriefAnswered | MakeTask: G `create`; BlockSender: A `addRuling` (Drop); Delegate: K |
| RulingAnswered | the workstream in `request.requestedBy` |
| TaskCompleted | J `Correlator.resolveForTask(task.id)`; G's work log (TaskDone entry) |
| every event | G `WorkLogService.attach`; integration's renderer relay |

## Workstreams: what each implements and consumes

| Workstream | Folder | Implements | Consumes |
|---|---|---|---|
| A Priority | `priority/` | PriorityEngine, ContactPriorityService, ProfileImporter (DefaultRulings and the repositories are done) | FocusSessionService and StageService (C), InboundItemRepository (I), RecurringTaskRepository (F), AssistantModel, TimeWindows, AssistantSettingsRepository, the Hub's ContextService and contact lookups |
| B Triage | `triage/` | TriageService, the ClassifyItem Judgement, investigators (the first: exceptions through an MCP connector) | InboundItemRepository (I), Investigator, AssistantModel |
| C Focus | `focus/` | FocusSessionService, StageService, the single screen UI (with integration) | AssistantSettingsRepository (intervals, sounds) |
| D Debrief | `debrief/` | DebriefService, RulingRequestService, the RankHeld Judgement, a tap DebriefInput | StageService (C), InboundItemRepository (I), AssistantModel, AssistantSettingsRepository |
| E Reply | `reply/` | ReplyService, ReplySender, the channel adapters (same thread, email, text) | RulingRequestService (D), AssistantSettingsRepository, the Hub's contacts and identities |
| F Pulse | `pulse/` | PulseService, DigestService, BacklogRanker, DevicePush, the RankBacklog Judgement, the device delivery setting row | AssistantTaskStore (G), DelegationService (K), DebriefService (D), RulingRequestService and StageService, FocusSessionService (C), DecisionRepository (A), IncidentRepository (J), DelegationRepository (K), ContactPriorityService (A), TimeWindows, AssistantModel, SharingHostService.publishEvent |
| G Worklog | `worklog/` | WorkLogService, AssistantTaskStore | StageService (C), InboundItemRepository (I), the Hub's BoardService |
| I Signals | `signals/` | ItemIntake, SignalIntake, SourceTagger, ReporterRegistry, CheckScheduler, the first checks | RulingRequestService (D) |
| J Correlation | `correlation/` | Correlator, AssistantContextKeeper, the MatchIncident and AssessScope Judgements | AssistantTaskStore (G), InboundItemRepository (I), TriageRepository (B), DecisionRepository (A), DelegationRepository (K), FocusSessionService (C), AssistantModel |
| K Delegation | `delegation/` | DelegationService | AssistantTaskStore (G), ReplyService (E), DecisionRepository (A), StageService (C), RulingRequestService (D), TriageRepository (B), InboundItemRepository (I), AssistantSettingsRepository, the Hub's ContactService |
| H Integration | (wiring) | constructing everything in PersonalHubExtension, the bus subscriptions above, the renderer relay, routes, tools, the raw relay gate | everything |

## The card contract (UI)

Every surface of the assistant is one [StageCard](models/StageCard.md) on the
one screen; C draws them all the same way with the design system
(`Documentation/ui/DesignSystem.md`). Producers never draw.

- `kind`: what it is (StageCardKind, also the show order); `producer`: which
  workstream acts on the answer.
- `title`, `lines` (short body lines), `evidence` (Evidence list, shown
  collapsed), `why` (the ruling or reason in plain words: "why am I seeing
  this").
- `actions`: CardActions, at most one `primary`. The card answers through
  `StageService.resolve(cardId, { actionId, input })`.
- `input`: an optional CardInput (Time, Duration, Text or Choice with
  `options`, a `suggested` value); answered with `actionId: 'input'`.
- `delivery` and `sound` go together: Now with BreakIn (interrupts, overdue
  hand-offs) or Ruling (a ruling request that cannot wait); Boundary always
  with None. Construction refuses anything else.
- `correction`: true adds the one correction action that can apply and needs
  `links.decisionId`: a card delivered Now (an Interrupt, an
  OverdueDelegation, a Ruling that broke in) gets only "This should have
  waited" (`correction.shouldHaveWaited`); a card delivered at a Boundary
  (Debrief and the others) gets only "This should have interrupted"
  (`correction.shouldHaveInterrupted`). `StageService.enqueue` adds it and
  drops the other one if a producer listed both; `StageCard.CORRECTION_ACTIONS`
  keeps both ids. One tap makes a Correction ruling (A).
- `links`: `itemId`, `taskId`, `incidentId`, `delegationId`,
  `rulingRequestId`, `debriefItemId`, `decisionId`, as the card needs
  (C's end-note card adds `sessionId`, and `title`: what an off-board
  session was on, '' for a board task, for G's off-board offer).
- `rank` orders cards of one kind; `dedupeKey` replaces a live card with the
  same key instead of stacking it.
- While Working nothing changes on screen: no counts, no badges, no ticking,
  no hint of what is held. The snapshot carries only state, the card on
  screen and the session.
- Sounds come from `AssistantSettings.soundFor(cue)` (empty when muted).
  Added by C: StageChanged and FocusIntervalEnded carry that id as
  `soundId`, so the screen needs no settings call; the ids the screen
  plays are `break-in`, `ruling` and `interval`; FocusSessionService has
  `watch(listener)` beyond its contract, which StageService uses to hear
  a break or a resume.
- Added by C, off-board work and the interval end: FocusSession has
  `title` (what the user typed for a session on no board task; '' when it
  is on a task) and `intervalEndedAt` (when the running interval's time ran
  out and its cue played; null while it runs), columns `title` and
  `interval_ended_at` on `hub_assistant_focus_sessions` with their ALTER
  lines. `FocusSessionService.start` takes `{ taskId }` or `{ title }`.
  `advance` no longer changes the state: it marks the interval over once and
  emits FocusIntervalEnded; the session stays Working or on its Break until
  the user takes the break or keeps working, and the next interval counts
  from that moment.

## The profile file

A user's answers are a file, never code (P8). The format is
[AssistantProfile](models/AssistantProfile.md):

```json
{
  "format": "lumabrowser-hub-assistant-profile",
  "version": 1,
  "label": "free text",
  "settings": { "any AssistantSettings field": "value" },
  "contextOrder": ["context names, highest first"],
  "people": [
    { "key": "person-key", "match": { "name": "", "handles": [], "role": "", "contexts": [] }, "isPriority": true, "note": "" }
  ],
  "rulings": [
    { "id": "unique-id", "label": "R1", "conditions": { "contexts": ["context name"], "persons": ["person-key"], "severities": [], "messageKinds": [], "timeWindows": [], "focusStates": [], "sourceKinds": [], "whoIsNeeded": [], "personIsPriority": true, "needsDetail": true }, "outcome": "Debrief", "firstAction": "Delegate", "delegateTo": "person-key", "resurfaceAfterMinutes": 120, "note": "" }
  ],
  "recurringTasks": [
    { "id": "unique-id", "title": "", "contextId": "context name", "daysOfMonth": [4], "lastDayOfMonth": true, "leadDays": 0 }
  ],
  "notes": { "free": "answers that are behaviour rather than rulings" }
}
```

- Rulings name contexts by name and people by key; A's ProfileImporter maps
  them to Hub ids (`profile.<id>`), reorders the contexts, sets priority flags
  and saves settings and recurring tasks. A ruling whose person is not found
  is skipped whole and reported.
- Reading a profile validates all of it: the format and version, the
  settings, every ruling's rubric, and that every context and person a ruling
  or task names is declared.
- Rulings are evaluated most specific first (`Ruling.mostSpecificFirst`: more
  conditions, then named people before "any priority contact", then origin:
  Correction, User, Profile, Default). An Interrupt must read the content
  (a severity or message kind), so no ruling can say "this person always
  interrupts".

## Seams for integration (H)

- **Constructing**: PersonalHubExtension builds one AssistantEventBus, the
  repositories over its DatabaseService, then the services with their
  collaborators, only when `AssistantSettings.enabled`.
- **Notifications in**: the Hub's notification observer hands each stored
  notification and its feed item to `ItemIntake.fromNotification`.
- **Reports in**: a route (for example `POST /api/hub/assistant/report`) calls
  `SignalIntake.report({ token, report })` and answers 401 for the
  `UNREGISTERED` code.
- **Events to the renderer**: integration subscribes once with
  `bus.subscribeAll((payload, name) => HubBroadcast.emit('assistant.' + name, payload))`;
  payloads are already plain objects. The screen listens for
  `assistant.StageChanged` (state, card, sound) and asks
  `StageService.snapshot()` on load. Nothing else needs to reach the renderer
  to draw the screen.
- **Card answers**: the renderer calls `StageService.resolve`; CardResolved
  goes to the producer's `handleCard`, and the correction actions to
  `PriorityEngine.handleCard`.
- **The LLM slot**: `manifest.js` declares `assistant` (label
  `Hub Assistant Model`) beside `summarizer` on the optional
  `core:llm-service`; AssistantModel calls `personal-hub.assistant`. A picker
  row belongs with the summaries model picker.
- **Device delivery mode**: LumaBrowser already relays every intercepted web
  notification to the user's registered devices when notification sharing is
  on. The relay lives in `core/network-sharing/host/events/HostAlertSources.js`
  (it listens to the Dashboard event broadcast and the interceptor's ingest)
  and `core/network-sharing/host/events/HostAlertEvents.js` (it maps a
  notification or a Hub event to a sharing event published through
  `SharingHostService.publishEvent`). That conflicts with the spec's rule that
  only digests and approved interrupts reach devices, so the user chooses a
  mode when the Hub is set up, stored as `AssistantSettings.deviceDelivery`
  ([DeviceDeliveryMode](models/DeviceDeliveryMode.md)). `DeliverAll` (the
  default, so an install behaves as before until the user chooses): the raw
  relay is untouched and devices keep receiving everything, and the
  assistant's digests and interrupts are sent as well. `HubDecides`: the
  assistant is the only thing that reaches the devices (digests at their
  slots, and interrupts); the raw relay of intercepted notifications is held
  back. Any relay asks `DevicePush.mayRelayRaw(notification)`, which answers
  from the mode, synchronously, and never throws (a broken setting answers
  true). Workstream F owns the setting's UI row and DevicePush; integration
  owns the gate in the raw relay. The contracts do not touch
  `core/network-sharing`.
- **Pushing**: DevicePush publishes through
  `SharingHostService.publishEvent({ kind, title, body, path, owner })`, one
  event per registered device credential (`owner`), which the Android app
  already follows on `/sharing/events`.
- **Board**: AssistantTaskStore wraps the Hub's BoardService for creating and
  moving tasks; parked and waiting states live in the columns the schema adds
  to `hub_tasks`, so the board keeps working as before for everything else.
- **Profile import**: a settings action reads a profile file and shows
  `ProfileImporter.plan` before `apply`.

## Choices awaiting confirmation

These were decided to keep going and can change before the workstreams
start; the final report lists them with the reasons.

- Default digest times 08:00, 12:00 and 17:00; default assistant name
  "LumaBrowser assistant"; a default confirmed outage interrupts at any hour.
- A Debrief outcome while no session runs becomes Digest, applied by A.
- A break is not a boundary; resurfaced tasks are asked at a boundary.
- R11 "surfaced" inside work hours is read as Debrief; "peak usage" is read
  as WorkHours.
- R12 shares its conditions with R7 in data, so every confirmed outage of
  that context in the first profile offers delegate first.
- `DeviceDeliveryMode` defaults to `DeliverAll`.
