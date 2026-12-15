# ReplyLadder

`extensions/personal-hub/assistant/reply/ReplyLadder.js`

The reply modes as a ladder, kept as data in this one place: each mode allows everything the mode below it allows, and each purpose names the lowest mode that may send it.

| Purpose | Lowest mode |
|---|---|
| Hold | AskForDetail |
| AskForDetail | AskForDetail |
| KnownIssue | AskForDetail |
| Acknowledge | Acknowledge |
| Handoff | Acknowledge |
| FullReply | FullReply |

Silent allows nothing. `HOLDS` (Hold, AskForDetail) are the purposes that hold a sender off.

## Methods

- `static allows(mode, purpose)`
- `static rank(mode)`: 0 for Silent up to 3 for FullReply.
- `static stricter(modeA, modeB)`: the lower one.
- `static isHold(purpose)`
