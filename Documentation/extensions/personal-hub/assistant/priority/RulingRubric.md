# RulingRubric

`extensions/personal-hub/assistant/priority/RulingRubric.js`

The rubric as it stands (P7): the stored rulings (profile, the user's own, corrections) over the product's [DefaultRulings](DefaultRulings.md), which ship as data and are only stored once the user changes one (a stored ruling with a default's id replaces it). Adding a ruling refuses, in plain words ([RulingWords](RulingWords.md)`.REFUSALS`), anything the rubric forbids, above all an interrupt that does not read the content. An edit by hand is stamped (`updatedAt`), so a profile imported again leaves it alone. Used by [PriorityEngine](PriorityEngine.md) and [RubricService](RubricService.md).

## Construction

`constructor({ rulings, now = () => new Date() })`: rulings: RulingRepository; now.

## Methods

- `all()`: every ruling, switched off included; `enabled()`: the ones the engine picks from; `find(id)`.
- `add(fields, origin = User)` -> Ruling: id `rul_...`, `createdAt` now; refused with a plain sentence when it would interrupt without a severity or message kind, do nothing, park without a time, or name a delegate without offering to hand off.
- `setEnabled(id, enabled)`, `setOutcome(id, outcome)` -> Ruling, stamped `updatedAt`. A missing ruling throws "That ruling no longer exists."
- `remove(id)` -> true: only `REMOVABLE` origins (User, Correction); otherwise "Only your own rulings and corrections can be removed. Switch this one off instead."
- `saveCorrection(fields)` -> Ruling: saves a Correction, first removing an earlier correction with exactly the same conditions, so the newest answer for a scope wins.
- `static build(fields)` -> Ruling, or throws the plain refusal.
