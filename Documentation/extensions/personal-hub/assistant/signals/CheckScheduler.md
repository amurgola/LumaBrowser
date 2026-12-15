# CheckScheduler

`extensions/personal-hub/assistant/signals/CheckScheduler.js`

Runs the registered checks on their schedule (workstream I) and injects the reports of failing ones through the reporting entry point, so a scheduled check reports what it finds instead of only logging it.

See [Contracts](../Contracts.md).

## Contract

```text
Contract (frozen):
  register(check) -> CheckRegistration: a Check; stores or refreshes its registration (name, context, system,
    interval), keeps its schedule.
  tick(at?) -> Promise<CheckResult[]>: runs every due check one at a time, records each run (status, error, next
    run at + interval), and calls SignalIntake.injectFromCheck for each Failing result. A check that throws is
    recorded as Error and never stops the others.
  list() -> CheckRegistration[]
Never: injects a healthy or errored result.
```

## Construction

`constructor({ registrations, intake, now, catalog = null, timers, timeoutMs = 60000, tickMs = 30000, onError = null, settings = null })`: settings: AssistantSettingsRepository, where `save` and `remove` keep the user's entries; registrations: CheckRegistrationRepository; intake: SignalIntake; now(); catalog: [CheckCatalog](CheckCatalog.md), needed by `load`; timers: `{ setTimeout, clearTimeout, setInterval, clearInterval }` (the real ones by default; tests pass manual ones); timeoutMs: how long one run may take; tickMs: how often `start()` ticks; onError(error) hears a report that could not be filed (the default logs it).

## Behaviour

- `register` keeps the schedule (next run, last run and result) of a check already registered and refreshes its name, context, system and interval; `enabled` follows the entry's `enabled` (default on). A changed interval moves the next run to the last run plus the new interval.
- `tick` runs, one at a time, every due, enabled registration whose check is loaded and is not still running from an earlier tick. A run that takes longer than `timeoutMs` is recorded as Error "Timed out after N s" and the check stays out of later ticks until that run settles. A run that throws, or answers with something that is not a CheckResult, is recorded as Error.
- **Failing since.** A Failing run starts `failingSince` (or keeps it); an Error run keeps it (a check that cannot look has not seen a recovery); a Healthy run clears it. While a check keeps failing its reports fold into the first one ([SignalIntake](SignalIntake.md)).
- **Recovery.** A Healthy run after a failure calls `SignalIntake.injectRecovery`, an Informational "<name> recovered" report. This goes beyond the frozen "never injects a healthy result" on purpose: an all-clear tells the user and correlation that the failure is over. Errored runs are never injected.
- A report that cannot be filed reaches onError; the run is still recorded.

## Methods

- `register(check)`
- `tick(at)` -> the results of the checks that ran.
- `list()`
- `load(entries)` -> `{ registrations, problems: [{ id, reason }] }`: entries are `AssistantSettings.checks`; builds them through the catalog, registers the good ones and forgets registrations no longer wanted.
- `start()`, `stop()`: tick every `tickMs` until stopped.

For the settings section (beyond the contract; door methods):

- `kinds()` -> the catalog's `kinds()`.
- `entries()` -> the user's entries as stored in `AssistantSettings.checks` (the edit form starts from one).
- `save(entry)` -> the CheckRegistration. entry: `{ id?, type, name, contextId, system, intervalMs, enabled?, ...the kind's fields }`. Without an id it is added with one made from the name (`Web health` gives `web-health`, then `web-health-2`); with one it replaces that entry, keeping fields the form does not show when the kind is unchanged; a kind field left empty is dropped. It is built through the catalog first: a name missing, a required field empty, an unknown kind or a kind's own refusal throws an Error with code `INVALID` and the plain reason, and nothing is stored. Otherwise it writes `AssistantSettings.checks` and `load`s again, so the check runs without a restart.
- `remove(id)` -> whether there was such an entry; writes the settings and loads again, so it stops at once and its schedule is forgotten.
