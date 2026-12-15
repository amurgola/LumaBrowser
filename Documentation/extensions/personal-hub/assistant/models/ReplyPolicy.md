# ReplyPolicy

`extensions/personal-hub/assistant/models/ReplyPolicy.js`

What the assistant may say to one person (a merged contact, so every address and handle they have is covered): the mode, the channels allowed and the channels never to use (never wins), whether the user has told the person (nothing is sent until then), tone notes and the disclosure wording (empty uses the settings' line).

## Fields

- `contactId`: `requiredText()`
- `mode`: `oneOf(ReplyMode, 'Silent')`
- `allowedChannels`: `listOf(ReplyChannel)`
- `neverChannels`: `listOf(ReplyChannel)`
- `personTold`: `flag()`
- `toldAt`: `time()`
- `toneNotes`: `text()`
- `disclosure`: `text()`
- `decidedAt`: `time()`
- `updatedAt`: `time()`
