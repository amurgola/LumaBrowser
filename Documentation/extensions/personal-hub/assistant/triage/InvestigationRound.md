# InvestigationRound

`extensions/personal-hub/assistant/triage/InvestigationRound.js`

Runs every investigator that applies to one item, side by side, and folds what they found into one finding. An investigator that throws (in `appliesTo` it is skipped), rejects or runs past the time limit is never fatal: the round carries on and records a Note evidence ("Could not check: ...") from that investigator.

## Construction

`constructor({ investigators = [], timeoutMs = 20000, now })`

## Methods

- `run(item)`: `{ evidence, confirmed, severityHint, ran }`. Evidence gets the investigator id as its source and the round's time when it has none; a finding with no evidence but a note keeps the note. `confirmed` is true when any investigator confirmed, false when one found the system healthy and none confirmed, else null. `severityHint` is the most severe hint among those that confirmed.
