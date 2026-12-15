# Ruling

`extensions/personal-hub/assistant/models/Ruling.js`

One ruling of the rubric, all data (P7): its conditions and its effect: an outcome, a first action (with who to delegate to), or both; a Park outcome says after how many minutes the task resurfaces (P3). A ruling says where it came from (default, profile, the user, a correction) and why (note). Constructing one enforces the rubric's rules: it must have an effect, and an Interrupt must read the content (severity or message kind), so no ruling can say "this person always interrupts". pick() is how rulings are evaluated, most specific first.

## Fields

- `id`: `requiredText()`
- `label`: `text()`. A short name the user sees ("R1", "Weekend outages").
- `origin`: `oneOf(RulingOrigin, 'User')`
- `conditions`: `record(RulingConditions, { required: true })`
- `outcome`: `optionalOneOf(DecisionOutcome)`
- `firstAction`: `optionalOneOf(FirstAction)`
- `delegateTo`: `optionalText()`. A contact id (a person key inside a profile file); only with firstAction Delegate.
- `resurfaceAfterMinutes`: `optionalNumber()`
- `note`: `text()`
- `enabled`: `flag(true)`
- `sourceDecisionId`: `optionalText()`. The decision a correction ruling was made from.
- `createdAt`: `time()`
- `updatedAt`: `time()`

## Construction

`constructor(values = {})`

## Methods

- `static mostSpecificFirst(a, b)`: The order rulings are tried in: more conditions first, then named people before "any priority contact" before anyone, then by origin (a correction before the user's own, before the profile, before a default). Equal ones keep their list order (sort is stable).
- `static pick(rulings, facts)`: { outcome: Ruling | null, action: Ruling | null } for facts (RulingFacts): among the enabled rulings that match, the most specific one that sets an outcome and the most specific one that sets a first action. Either may be null; what happens then is the priority engine's fallback.
