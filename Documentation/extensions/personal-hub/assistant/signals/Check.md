# Check

`extensions/personal-hub/assistant/signals/Check.js`

Base of a check (workstream I): one small file with one job: look at something and say healthy, or failing with evidence. The CheckScheduler runs registered checks on their interval and injects what failing ones report. A new check is one subclass.

## Contract

```text
Contract (frozen):
  id -> string (stable), name -> string, contextId -> string | null, system -> string, intervalMs -> number.
  run({ now }) -> Promise<CheckResult>: status Healthy, or Failing with a title, a severityClaim and evidence.
    A check that cannot run resolves status Error with the reason (or the scheduler records the rejection as one).
Never: sends a message or injects a report itself (the scheduler does).
```

## Writing one

A file in `signals/checks/` whose class extends Check and names its `static TYPE`. [CheckCatalog](CheckCatalog.md) finds it there; the user's `AssistantSettings.checks` say which run and against what, as entries `{ type, id, name, contextId, system, intervalMs, enabled, ...whatever the type reads }`. The entry is `this.config` (frozen), the Hub's capabilities a check may use (`fetch`, `callTool`) are `this.tools`, and `healthy`, `failing` and `errored` build the result, so `run` is the only method to write. A kind also says, as data, what the settings section asks for: `static LABEL` (what it does in plain words, for example "A web address answers") and `static FIELDS = [{ key, label, placeholder?, required? }]`; the section draws one labelled input per field, so a new kind needs no UI code, and a required field left empty refuses the entry. The first two are [HttpStatusCheck](checks/HttpStatusCheck.md) and [ToolResultCountCheck](checks/ToolResultCountCheck.md).

## Construction

`constructor(config = {}, tools = {})`

## Methods

- `get id`: `config.id`; throws when missing.
- `get name`: `config.name`, else the id.
- `get contextId`, `get system`
- `get intervalMs`: `config.intervalMs` when a positive number, else 300000.
- `run({ now })`: the subclass writes it.
- `healthy(now)`
- `failing(now, { title, severityClaim, evidence })`: evidence entries become Report evidence from this check's name; the claim defaults to `config.severityClaim`, else SuspectedOutage.
- `errored(now, reason)`
