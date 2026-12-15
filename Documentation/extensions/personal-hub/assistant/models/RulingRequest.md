# RulingRequest

`extensions/personal-hub/assistant/models/RulingRequest.js`

A question the assistant cannot proceed without (may I reply to this person, when to check back, an overdue hand-off, a resurfaced task, tag this source, was this split right, settle this collision): the prompt, the allowed answers, an optional typed input, when it is delivered, where it stands, what it links to (itemId, taskId, contactId, delegationId, incidentId, sourceKey, decisionId), a dedupe key so the same question is never open twice, who asked, the answer, and whether the user may put it off to the next boundary.

## Fields

- `id`: `requiredText()`
- `kind`: `oneOf(RulingRequestKind)`
- `prompt`: `text()`
- `answers`: `listOf(CardAction)`
- `input`: `record(CardInput)`
- `delivery`: `oneOf(Delivery, 'Boundary')`
- `state`: `oneOf(RequestState, 'Open')`
- `links`: `object()`
- `dedupeKey`: `text()`
- `requestedBy`: `optionalOneOf(CardProducer)`
- `requestedAt`: `time({ required: true })`
- `answeredAt`: `time()`
- `answerId`: `optionalText()`
- `answerValue`: `optionalText()`
- `dismissable`: `flag(true)`: false when the card may offer no "Not now" and only an answer closes it (a resurfaced task needs an answer or a new time). Added by workstream D.
- `cardId`: `optionalText()`: the live card asking it on the focus screen, null when none; kept so it can be withdrawn after a restart. Added by workstream D.
