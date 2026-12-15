# PriorityDecision

`extensions/personal-hub/assistant/models/PriorityDecision.js`

What the priority engine decided for one item and why: the outcome and the ruling that produced it, the first action and the ruling that set it, who to delegate to, a plain reason, the inputs it saw (severity, time window, focus state), the resurface time of a park, the decision it replaces after a re-evaluation, and the correction the user applied to it, if any.

## Fields

- `id`: `requiredText()`
- `itemId`: `requiredText()`
- `incidentId`: `optionalText()`
- `contactId`: `optionalText()`. The sender the decision was made on (addition by A; what a correction is scoped to)
- `contextId`: `optionalText()`. The item's context (addition by A)
- `outcome`: `oneOf(DecisionOutcome)`
- `rulingId`: `optionalText()`. null only when no ruling matched and the built-in fallback decided
- `firstAction`: `optionalOneOf(FirstAction)`
- `firstActionRulingId`: `optionalText()`
- `delegateTo`: `optionalText()`
- `reason`: `text()`
- `severity`: `optionalOneOf(Severity)`
- `messageKind`: `optionalOneOf(MessageKind)`. The triage's message kind (addition by A)
- `timeWindow`: `optionalOneOf(TimeWindow)`
- `focusState`: `optionalOneOf(FocusState)`
- `resurfaceAt`: `time()`
- `supersedesId`: `optionalText()`
- `correction`: `optionalOneOf(CorrectionDirection)`
- `decidedAt`: `time({ required: true })`
