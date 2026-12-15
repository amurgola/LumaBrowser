# AssistantServices

`extensions/personal-hub/assistant/AssistantServices.js`

Composition: builds every assistant service and repository with its real collaborators, in dependency order, over
one bus. Used only by [AssistantRuntime](AssistantRuntime.md).

## Methods

- `static build({ db, bus, now, hub, seams })` -> every service and repository keyed by class name, plus
  `AssistantModel`.
  - `hub`: `contexts, contextRows, contactRows, affiliationRows, relations, contacts, board, boardTasks, taskSources,
    secrets, calendar, browser, tabs, locator, feedItem, readSource, readsMail, announce, llm, mcp(), sharing(), fetch`.
    `readSource(threadId)` and `readsMail(threadId)` are the Hub's `snapshotThread` and `readsMail`, given to
    [SourceReader](signals/SourceReader.md) (without them nothing is read at its source).
  - `seams` (tests): `model` (else `AssistantModel` over the `personal-hub.assistant` slot of `hub.llm`),
    `channelAdapters` (else the five real ones: Slack thread, mail thread, ClickUp comment, mailbox, text message),
    `publish` and `listPaired` (else Network Sharing, read at push time; a push while sharing is off fails with
    `DevicePush.NOT_SHARING`; revoked credentials are left out), `timers` (CheckScheduler and PulseService), `log`, `source` (`{ read(threadId), isMail(threadId) }` in place of
    the Hub's `readSource` and `readsMail`).

Order: repositories; Stage and focus; ruling requests and the task store; priority (ContactPriorityService,
PriorityEngine, ProfileImporter, RubricService); signals (SourceTagger, ItemIntake, ReporterRegistry, SignalIntake,
SourceReader, CheckScheduler with a CheckCatalog over `fetch` and MCP tools); triage (investigators from the settings through
`McpConnectorInvestigator.fromSettings`, people limited to the item's context), then
[HeldSourceCatchUp](signals/HeldSourceCatchUp.md) (it re-triages, and renames tasks through `hub.board`); replies; debrief; delegation (with the HandOffPeopleRepository as its `marks`);
correlation (AssistantContextKeeper, Correlator, TaskSignalsService); pulse (DevicePush, BacklogRanker,
DigestService, [TomorrowReminder](pulse/TomorrowReminder.md), PulseService); the work log, with [SessionEndAnswer](focus/SessionEndAnswer.md) (the task store, the
stage, DelegationService and the same TomorrowReminder the pulse uses, so "Remind me tomorrow" means one thing on
every card). The stage is built before the task store, so it gets a `taskTitle(taskId)` that reads
the store when a boundary comes (the end note names the session's task).

MCP tools are reached through `hub.mcp().getManager()` on each call; with no MCP Connector the call fails with "the
MCP Connector is not active".
