# CheckRegistration

`extensions/personal-hub/assistant/models/CheckRegistration.js`

The schedule and last outcome of one registered check: its id and name, the context and system it watches, how often it runs, whether it is on, when it runs next, and how its last run went.

## Fields

- `id`: `requiredText()`
- `name`: `text()`
- `contextId`: `optionalText()`
- `system`: `text()`
- `intervalMs`: `number(300000)`
- `enabled`: `flag(true)`
- `nextRunAt`: `time()`
- `lastRunAt`: `time()`
- `lastStatus`: `optionalOneOf(CheckStatus)`
- `lastError`: `text()`
- `failingSince`: `time()`. when the current run of failures began; kept through a run that could not look, cleared by a healthy one (addition, I)
