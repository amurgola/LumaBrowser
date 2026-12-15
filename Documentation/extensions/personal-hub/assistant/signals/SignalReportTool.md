# SignalReportTool

`extensions/personal-hub/assistant/signals/SignalReportTool.js`

The MCP door of the reporting entry point: the tool `hub_report_signal`, so an agent (a timed task, a monitor script run by an agent) reports a failure into the Hub with its reporter token, the same way the REST route does.

## Definition

`static DEFINITION`: name `hub_report_signal`, `mutating: true`, input `{ token, title, severityClaim?, system?, contextId?, sourceKind? (Monitor, Platform, ScheduledTask), evidence?, counts?, observedAt? }` with `token` and `title` required. Integration adds it to HubTools' `TOOLS`.

## Construction

`constructor({ intake })`: intake: [SignalIntake](SignalIntake.md).

## Methods

- `handle(args)` -> `{ success: true, reportId, itemId, repeated }`, or `{ success: false, error, code }` for an unknown token (`UNREGISTERED`), a bad report (`INVALID`) or anything else (no code, a generic message).
