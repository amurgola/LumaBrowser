# SourceKey

`extensions/personal-hub/assistant/models/SourceKey.js`

The key that names one source of inbound items, so a tag, a correction or a policy can point at it: a conversation on an app ("slack|channel|#alerts") or a sender on an app ("gmail|sender|alerts@example.com"), in lower case with the spaces trimmed. A source tag is keyed by it, and an intercepted item carries it as sourceId.

## Methods

- `static forConversation(app, conversation)`
- `static forSender(app, handle)`
- `static parse(key)`: { app, scope: 'channel' | 'sender', name } of a key, or null when it is not one.
