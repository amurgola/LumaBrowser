# Delegation

`extensions/personal-hub/assistant/models/Delegation.js`

Work handed to someone else (P12): the task, the person (a merged contact), how and when they were asked, the check-back time, the state, the severity of the underlying problem (an overdue hand-off is delivered at it) and the reply when one arrives. Also why a ReachOut hand-off was not sent, whether the user asked to be told at once, and the live card about it.

## Fields

- `id`: `requiredText()`
- `taskId`: `requiredText()`
- `contactId`: `requiredText()`
- `mode`: `oneOf(DelegationMode)`
- `channel`: `optionalOneOf(ReplyChannel)`. the route the hand-off was sent on (ReachOut only)
- `message`: `text()`
- `askedAt`: `time({ required: true })`
- `checkBackAt`: `time({ required: true })`
- `state`: `oneOf(DelegationState, 'Waiting')`
- `severity`: `optionalOneOf(Severity)`
- `replyItemId`: `optionalText()`
- `replyText`: `text()`
- `repliedAt`: `time()`
- `closedAt`: `time()`
- `handoffBlocked`: `optionalOneOf(ReplyBlockReason)`. why the reply layer did not send a ReachOut hand-off (the hand-off then only watches), null when it was sent (added by K)
- `returnNow`: `flag(false)`. the user asked to be told at once if the check-back passes with no answer ("let me know immediately"); an overdue hand-off is then delivered Now (added by K)
- `cardId`: `optionalText()`. the live card about this hand-off on the focus screen, withdrawn when the hand-off changes elsewhere (added by K)
