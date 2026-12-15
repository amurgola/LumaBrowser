# TriageResult

`extensions/personal-hub/assistant/models/TriageResult.js`

Triage's reading of one item: severity and message kind, confidence (0 to 1), the evidence gathered, whether the sender was asked for detail and whether detail is still needed, the questions outstanding, who is needed (with the contact when it is someone else), the affected system, a one-line summary and whether a model or the rules read it.

## Fields

- `id`: `optionalText()`. Set by storage; a re-triage is a new result with a new id.
- `itemId`: `requiredText()`
- `severity`: `oneOf(Severity)`
- `messageKind`: `oneOf(MessageKind, 'Update')`
- `confidence`: `number(0)`
- `evidence`: `listOf(Evidence)`
- `askedSender`: `flag()`
- `needsDetail`: `flag()`
- `questions`: `listOf()`
- `whoIsNeeded`: `oneOf(WhoIsNeeded, 'User')`
- `neededContactId`: `optionalText()`
- `affectedSystem`: `text()`
- `summary`: `text()`
- `method`: `text('rules')`. 'model' or 'rules'
- `triagedAt`: `time({ required: true })`
