# DigestEntry

`extensions/personal-hub/assistant/models/DigestEntry.js`

One line of a digest: what it is about (item, decision, task), its context, title, the line shown and its rank.

## Fields

- `itemId`: `optionalText()`
- `decisionId`: `optionalText()`
- `taskId`: `optionalText()`
- `threadId`: `optionalText()` (added: the item's conversation, so a digest line about a message opens it)
- `contextId`: `optionalText()`
- `contextName`: `optionalText()` (added by F: the context's name when the digest was written, for the chip)
- `contextColor`: `optionalText()` (added by F: the context's colour then)
- `title`: `text()`
- `line`: `text()`
- `rank`: `number()`
