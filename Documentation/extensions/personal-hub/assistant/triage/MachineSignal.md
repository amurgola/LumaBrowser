# MachineSignal

`extensions/personal-hub/assistant/triage/MachineSignal.js`

What triage may conclude from a machine item alone (see [SignalNature](../models/SignalNature.md)). A source that states a system's condition (nature State, or an outage-level `severityClaim` such as a check's report) proves an outage by itself. A source of events (an exception feed, a development log), and a machine item with no nature and no claim, proves only that an error happened: one stack trace that says "503" is never an outage. Whether many events mean wider scope is correlation's judgement (J, AssessScope), never a count.

## Methods

- `static isMachine(item)`: the source kind is not Person.
- `static provesOutage(item)`: a machine item with a ConfirmedOutage or SuspectedOutage claim, or nature State.
- `static isEvent(item)`: a machine item that proves nothing by itself and has no claim.
