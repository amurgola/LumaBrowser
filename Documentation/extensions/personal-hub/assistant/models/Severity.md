# Severity

`extensions/personal-hub/assistant/models/Severity.js`

How serious an inbound item is, as triage reads it from the content. ALL is in rank order, most severe first: a confirmed outage, a suspected one (claimed, not yet confirmed), a confirmed partial problem (slow, one feature broken), something that needs the user right now, a request with a deadline, one without, a question, plain information (small talk included), and spam.

## Values

`ConfirmedOutage`, `SuspectedOutage`, `Degraded`, `ImmediateRequest`, `DeadlineRequest`, `OpenRequest`, `Question`, `Informational`, `Spam`

## Methods

- `static rank(value)`: 0 for the most severe; a value outside the list ranks last.
- `static isAtLeast(value, floor)`: Whether value is as severe as floor or more.
