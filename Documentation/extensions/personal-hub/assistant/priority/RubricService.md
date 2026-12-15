# RubricService

`extensions/personal-hub/assistant/priority/RubricService.js`

The rubric as the user reads and changes it in Settings (workstream A, P7): every ruling in plain words with where it came from, switching one off or on, changing what it does, removing one of the user's own, and adding one from a collision the user settled. Refusals come back as plain sentences. The engine decides with the same rubric ([RulingRubric](RulingRubric.md)), so a change here applies to the next decision. The UI door for [RulingsSection](../../ui/settings/RulingsSection.md); wiring is on the [PriorityEngine](PriorityEngine.md#wiring) page.

## Construction

`constructor({ rulings, contacts, contexts, now = () => new Date() })`: rulings: RulingRepository; contacts: ContactPriorityRepository (names, the priority contacts); contexts: the Hub's ContextService (`list`); now.

## Methods

- `list()` -> `[{ ruling, when, then, origin, note, removable, changed }]`: corrections, the user's own, the profile's (by label, R2 before R12), then the built-in ones; switched-off rulings included.
- `choices()` -> `{ contexts, people, severities, messageKinds, timeWindows, focusStates, outcomes }`, each `[{ value, label }]`: what the add form offers (people are the priority contacts).
- `setEnabled(id, enabled)`, `setOutcome(id, outcome)` -> the changed entry. Changing a built-in ruling stores it under the same id.
- `remove(id)` -> `{ removed }`: the user's own and corrections only.
- `add(fields)` -> the new entry; `fields` is `{ label?, conditions, outcome, note? }`, always the user's own.

`OUTCOMES` (what the add form offers): Interrupt, Debrief, Digest, Drop. A Park needs a resurface time, so it comes from a profile file.
