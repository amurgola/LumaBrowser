# RulingConditions

`extensions/personal-hub/assistant/models/RulingConditions.js`

The conditions of a ruling, all data (P7): which contexts, people (or any priority contact), severities, message kinds, time windows, focus states, source kinds, whether detail is still needed, and who is needed. An empty list or a null flag means "any". A ruling matches an item when every condition it sets holds, and the more conditions it sets the more specific it is. Contexts and persons hold Hub ids once imported (names and person keys inside a profile file).

## Fields

- `contexts`: `listOf()`
- `persons`: `listOf()`
- `personIsPriority`: `optionalFlag()`
- `severities`: `listOf(Severity)`
- `messageKinds`: `listOf(MessageKind)`
- `timeWindows`: `listOf(TimeWindow)`
- `focusStates`: `listOf(FocusState)`
- `sourceKinds`: `listOf(SourceKind)`
- `needsDetail`: `optionalFlag()`
- `whoIsNeeded`: `listOf(WhoIsNeeded)`

## Methods

- `specificity()`: How many conditions are set; more is more specific.
- `matches(facts)`: facts: RulingFacts (or a plain object of its fields). Every set condition must hold; a missing fact fails a set list condition.
- `readsContent()`: Whether the conditions read the content (severity or message kind); an interrupt needs one.
- `personWeight()`: 2 for named people, 1 for "any priority contact", 0 for anyone: the tie-break after specificity.
