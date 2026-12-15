# ReplyPolicyRepository

`extensions/personal-hub/assistant/reply/ReplyPolicyRepository.js`

Plain queries over hub_assistant_reply_policies: one reply policy per merged contact, read and saved by contact id. A contact with no row has no policy (the assistant stays silent and asks once).

Table: `hub_assistant_reply_policies`, rows as `ReplyPolicy`.

## Methods

- `listAll()`
- `moveTo(fromContactId, toContactId)`: Moves a policy to another contact id (contacts merged); the target's own policy, if any, is kept.
