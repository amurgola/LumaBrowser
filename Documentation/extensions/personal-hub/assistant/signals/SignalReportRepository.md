# SignalReportRepository

`extensions/personal-hub/assistant/signals/SignalReportRepository.js`

Plain queries over hub_assistant_reports: every injected machine report, newest first or of one reporter, and the inbound item made from one.

Table: `hub_assistant_reports`, rows as `SignalReport`.

## Methods

- `recent(limit = 100)`
- `ofReporter(reporterId, limit = 100)`
- `latestAbout(reporterId, system, since = null, limit = 20)`: The reports of one reporter about one system, last received first (`COALESCE(last_received_at, received_at)`, then insertion order); since (ISO) keeps those last received at or after it. SignalIntake reads them to fold a repeat into the report it repeats (added by I).
- `linkItem(id, itemId)`
