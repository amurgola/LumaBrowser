# ReplyPolicyMerge

`extensions/personal-hub/assistant/reply/ReplyPolicyMerge.js`

Keeps reply policies right when the user joins two contacts into one person. The joined person keeps one policy: the one either of them had, or, when both had one, the stricter of the two field by field.

| Field | Joined |
|---|---|
| mode | the lower of the two (ReplyLadder) |
| allowedChannels | only those both allowed (the joined person's order) |
| neverChannels | every channel either marked never |
| personTold | only when both were told (toldAt the later of the two) |
| toneNotes | both, each once |
| disclosure, decidedAt | the joined person's, else the other's |

The absorbed contact's own row stays where it was, so undoing the merge gives that person their policy back. A split needs nothing: the person split off is someone new, has no policy and is asked about once.

## Construction

`constructor({ policies, now })`

## Methods

- `merged(intoId, fromId)` -> the joined person's policy, or null when neither had one.
- `static stricter(a, b)`
