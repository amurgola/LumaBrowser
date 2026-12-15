# RulingRequestRepository

`extensions/personal-hub/assistant/debrief/RulingRequestRepository.js`

Plain queries over hub_assistant_ruling_requests: the questions waiting for the user (oldest first, by delivery), the open request with a dedupe key (so one question is never asked twice), and recording an answer or a withdrawal.

Table: `hub_assistant_ruling_requests`, rows as `RulingRequest`. `dismissable` is stored as 0/1 (column default 1); `cardId` in `card_id`.

## Methods

- `listOpen(delivery = null)`: Open requests, optionally of one delivery, oldest first.
- `openByDedupe(dedupeKey)`
- `answeredByDedupe(dedupeKey)`: The last answered request with a dedupe key (a question already settled), or null.
- `markAnswered(id, { answerId, answerValue = null, at })`
- `markWithdrawn(id, at)`
