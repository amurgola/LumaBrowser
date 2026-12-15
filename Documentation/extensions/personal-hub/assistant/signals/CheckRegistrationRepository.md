# CheckRegistrationRepository

`extensions/personal-hub/assistant/signals/CheckRegistrationRepository.js`

Plain queries over hub_assistant_checks: the schedule and last outcome of every registered check, those due to run, and recording a run.

Table: `hub_assistant_checks`, rows as `CheckRegistration`.

## Methods

- `listAll()`
- `listDue(at)`: Enabled checks never run or whose next run is at or before at, soonest first (then by id, so the order is stable).
- `recordRun(id, { status, error = '', ranAt, nextRunAt, failingSince = null })`: failingSince (added by I) is when the current run of failures began; null once the check is healthy again.
