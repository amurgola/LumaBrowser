# PushMessage

`extensions/personal-hub/assistant/models/PushMessage.js`

One push to the user's registered devices: a digest or an interrupt, its title and body, the path the app opens when tapped, the devices it is for, and the ids it refers to (digestId, decisionId, itemId).

## Fields

- `kind`: `oneOf(PushKind)`
- `title`: `text()`
- `body`: `text()`
- `path`: `text()`
- `deviceIds`: `listOf()`
- `refs`: `object()`
