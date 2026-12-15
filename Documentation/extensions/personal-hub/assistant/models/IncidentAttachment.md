# IncidentAttachment

`extensions/personal-hub/assistant/models/IncidentAttachment.js`

One item attached to an incident, with the reassessment made when it arrived: whether it changed the picture (scope or severity), the severity before and after, and why (the reason names what was new, or why it was an echo).

## Fields

- `incidentId`: `requiredText()`
- `itemId`: `requiredText()`
- `attachedAt`: `time({ required: true })`
- `changedPicture`: `flag()`
- `severityBefore`: `optionalOneOf(Severity)`
- `severityAfter`: `optionalOneOf(Severity)`
- `reason`: `text()`
