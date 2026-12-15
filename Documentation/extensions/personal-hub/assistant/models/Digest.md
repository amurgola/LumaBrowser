# Digest

`extensions/personal-hub/assistant/models/Digest.js`

A quiet digest for one slot: the slot time, when it was built, its state, its ranked entries, when it was shown in the Hub and which devices it reached ([{ deviceId, at, ok }]).

## Fields

- `id`: `requiredText()`
- `slotAt`: `time({ required: true })`
- `builtAt`: `time()`
- `state`: `oneOf(DigestState, 'Pending')`
- `entries`: `listOf(DigestEntry)`
- `deliveredInHubAt`: `time()`
- `deliveredTo`: `listOf()`
