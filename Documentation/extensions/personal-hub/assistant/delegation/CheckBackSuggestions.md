# CheckBackSuggestions

`extensions/personal-hub/assistant/delegation/CheckBackSuggestions.js`

The check-back time the assistant suggests when work is handed off, scaled to how serious the problem is: short for something breaking production, long for routine work. The table is data in this one place; the user always accepts the suggestion or gives another time, so there is no fixed default.

## The table

| Severity | Suggested check-back |
|---|---|
| ConfirmedOutage, SuspectedOutage | 30 minutes |
| Degraded, ImmediateRequest | 1 hour |
| DeadlineRequest | 4 hours |
| OpenRequest, Question | 1 day |
| Informational, Spam | 2 days |
| no severity (a board task nobody triaged) | 1 day (`ROUTINE_MINUTES`) |

## Methods

- `static suggest(severity, at)`: `{ minutes, at }` counted from `at` (a Date or ISO string).
- `static minutesFor(severity)`: the minutes for a severity (or null).
