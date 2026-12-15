# RulingFacts

`extensions/personal-hub/assistant/models/RulingFacts.js`

The facts about one item a ruling is matched against: its context and sender (and whether the sender is a priority contact), its severity and message kind, the time window and focus state at the moment, the source kind, whether detail is still needed, and who is needed.

## Fields

- `contextId`: `optionalText()`
- `contactId`: `optionalText()`
- `personIsPriority`: `flag()`
- `severity`: `optionalOneOf(Severity)`
- `messageKind`: `optionalOneOf(MessageKind)`
- `timeWindow`: `optionalOneOf(TimeWindow)`
- `focusState`: `optionalOneOf(FocusState)`
- `sourceKind`: `optionalOneOf(SourceKind)`
- `needsDetail`: `flag()`
- `whoIsNeeded`: `optionalOneOf(WhoIsNeeded)`
