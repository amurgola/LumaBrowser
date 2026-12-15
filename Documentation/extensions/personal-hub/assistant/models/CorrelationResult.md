# CorrelationResult

`extensions/personal-hub/assistant/models/CorrelationResult.js`

What correlation did with one item: attached it to an open incident or task, opened a new incident (and its task), or neither; and whether the item changed the picture, with the reason.

## Fields

- `itemId`: `requiredText()`
- `incidentId`: `optionalText()`
- `taskId`: `optionalText()`
- `attached`: `flag()`
- `opened`: `flag()`
- `changedPicture`: `flag()`. true for a new incident too: a new item always needs a decision
- `reason`: `text()`

Additions (workstream J, optional, with defaults):

- `severity`: `optionalOneOf(Severity)`. The incident's assessed severity after this item; for a raised result, the floor a re-decision uses.
- `supersedesId`: `optionalText()`. When the picture changed on an attached item, the newest decision about the incident, which the re-decision supersedes.
- `delegationId`: `optionalText()`. The hand-off this item answers (K's `noticeReply` brings the task back).
- `knownIssue`: `flag()`. A person reported a problem something or someone else had already reported; E may tell them it is known, within their reply policy.
