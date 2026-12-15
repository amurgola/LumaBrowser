# SignalIntake

`extensions/personal-hub/assistant/signals/SignalIntake.js`

The reporting entry point (workstream I, P10): scheduled tasks, monitors and the assistant's own checks report failures straight into the Hub, through the REST API ([SignalReportRoute](SignalReportRoute.md)) and the MCP server ([SignalReportTool](SignalReportTool.md)), so the user hears of a failure before anyone writes about it. A report is evidence: it can confirm an outage with no human message.

See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen):
  report({ token, report }) -> { report: SignalReport, item: InboundItem }
    token: the caller's reporter token; report: { sourceKind?, contextId?, system?, severityClaim, title, evidence,
    observedAt? } (sourceKind, context and system default to the reporter's). Throws an Error with code
    'UNREGISTERED' for an unknown or revoked token (the route answers 401). Stores the report, makes the item
    through ItemIntake.fromReport, emits SignalReported { report, item }.
  injectFromCheck(registration, result) -> { report, item } | null: a failing CheckResult of a registered check
    becomes a ScheduledTask report under the check's own reporter; healthy and errored runs give null.
Never: accepts an unregistered caller, or drops a valid report.
```

## Construction

`constructor({ reporters, reports, intake, bus, now = () => new Date() })`: reporters: ReporterRegistry; reports: SignalReportRepository; intake: ItemIntake; bus; now().

## Behaviour

- **Checking the call.** The token is verified by [ReporterRegistry](ReporterRegistry.md); an unknown or revoked one throws code `UNREGISTERED` and the time of the refusal is kept in memory for the settings section. The report is cleaned by [ReportValidator](ReportValidator.md), which throws code `INVALID` with a plain reason (the route answers 400).
- **One failure, one item.** A report that repeats one already filed is folded into it: same reporter, same system, the same title once numbers, times, ids and links are masked ([TextTemplate](TextTemplate.md)), and a claim no worse than the first. For a reporter that is within 30 minutes of when the earlier one was last received (`REPEAT_WINDOW_MS`, sliding); for a check, for as long as it keeps failing. A newer all-clear (an Informational report) ends the match. A repeat updates the stored report (evidence, observedAt, lastReceivedAt, `repeats` + 1) and its item, and emits SignalReported with `repeated: true`; it makes no new item and no ItemReceived. A worse claim, another system or another title is a new report.
- **A new report** is stored (receivedAt and lastReceivedAt now), its item made through `ItemIntake.fromReport` (ItemReceived), the two linked, and SignalReported `{ report, item }` emitted.
- **A check** reports under its own reporter id `check:<check id>`, as ScheduledTask, with the check's name, context and system; the title defaults to "<name> is failing".

## Methods

- `report({ token, report })` -> `{ report, item, repeated }`
- `injectFromCheck(registration, result)` -> `{ report, item, repeated }` or null for a run that is not Failing.
- `injectRecovery(registration, result)` -> `{ report, item }`: a check that failed and is healthy again files an Informational "<name> recovered" report, so what was told of the failure hears that it is over (CheckScheduler calls it; never folded as a repeat).
- `lastRejection()` -> `{ at }` or null: the last refused call since the app started.
- `static checkReporterId(checkId)` -> `'check:<checkId>'`.

## Wiring

What integration (H) does to bring workstream I to life. Nothing here is done yet: the signals classes are built and tested over the real database, but no Hub file constructs or mounts them.

**Construction**, inside PersonalHubExtension when the assistant is on, over the extension's DatabaseService `db`, the one AssistantEventBus `bus` and the shared `now`:

```js
const items = new InboundItemRepository(db);
const tags = new SourceTagger({ tags: new SignalSourceTagRepository(db), requests: rulingRequestService, bus, now, items });
const itemIntake = new ItemIntake({ items, tags, bus, now });
const reporterRegistry = new ReporterRegistry({ reporters: new SignalReporterRepository(db), now });
const signalIntake = new SignalIntake({ reporters: reporterRegistry, reports: new SignalReportRepository(db), intake: itemIntake, bus, now });
const catalog = new CheckCatalog({ tools: { fetch: globalThis.fetch, callTool } });
const checkScheduler = new CheckScheduler({ registrations: new CheckRegistrationRepository(db), intake: signalIntake, now, catalog, settings: assistantSettingsRepository });
```

`callTool(name, args)` is the app's MCP tool call; give checks read-only tools only (a check must never change anything).

**Notifications in.** In `PersonalHubExtension._observe`, after the filing is known, hand every stored notification over (also the ones with no sender, which `_observe` skips today: an integration's channel post has none):

```js
itemIntake.fromNotification({ notification: last, thread: found.thread, contextId, contactId: contact ? contact.id : null });
```

where `contact` is the merged contact `contacts.observe` or `contacts.lookup` gives for the sender. It never throws.

**Events to subscribe.**

- `RulingAnswered`: when `request.requestedBy === 'Signals'` (kind SourceTag), call `tags.handleRuling(request)`.
- I emits `ItemReceived`, `SignalReported` and `SourceTagged`; the decision flow listens to ItemReceived as described in [Contracts](../Contracts.md).

**Routes and tools.**

- In `HubRoutes.router()`, mount the report route **before** `router.use(this._guard())`, since a reporter's token is its credential and the Hub's inbound token must not be needed: `new SignalReportRoute({ intake: signalIntake }).mount(router)` gives `POST /api/hub/assistant/report`.
- In `HubTools`, add `SignalReportTool.DEFINITION` to `TOOLS` and a handler `hub_report_signal: (args) => new SignalReportTool({ intake: signalIntake }).handle(args)` (or one instance made at construction).

**Settings section.** Register [SignalSourcesSection](../../ui/settings/SignalSourcesSection.md) in `HubSettingsTab` (`sections.signals = new SignalSourcesSection(this)`, with its `html()` placed where the other sections go). It reaches the main process through the assistant door `call('assistant', '<Service>.<method>', [args])` and expects `{ success, result }` back. The door must expose:

- `SourceTagger.list`, `SourceTagger.tag`, `SourceTagger.untag`
- `ReporterRegistry.list`, `ReporterRegistry.register`, `ReporterRegistry.revoke`
- `CheckScheduler.list`, `CheckScheduler.kinds`, `CheckScheduler.entries`, `CheckScheduler.save`, `CheckScheduler.remove`
- `SignalIntake.lastRejection`

A refused `CheckScheduler.save` must come back as `{ success: false, error }` with the error's message (the plain reason), which the section shows next to Save.

and the Hub channels it already has: `listContexts`, `getInboundInfo` (for `baseUrl`).

**Startup and shutdown.** At startup `checkScheduler.load(settings.checks)` (log its `problems`, one line each), then `checkScheduler.start()`; when AssistantSettings change, `load` again with the new `checks`; at shutdown `checkScheduler.stop()`.

**Other extensions that could report** (not changed by I):

- *timed-tasks*: register a reporter for a timed task in the settings section and give the task's agent the `hub_report_signal` tool with the token in its prompt, or have its script `POST /api/hub/assistant/report` with `X-Hub-Reporter-Token`. Today a failed timed task is only recorded in its own run history.
- *page-change-detector*: its public API has `onChange(callback)`; integration can subscribe and file a report through `signalIntake.report` with a reporter registered for it (an internal token kept in the main process). A monitor whose check fails (`last_status` `error`) is today only logged; the same subscription, or a check type over its `getAllMonitors()`, would report it.
