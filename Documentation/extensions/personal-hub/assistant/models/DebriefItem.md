# DebriefItem

`extensions/personal-hub/assistant/models/DebriefItem.js`

One item held for the "while you were away" debrief: its kind, the prompt, the answers allowed, what it links to, where it stands, the rank the last re-ranking gave it, the answer once given, its live card, and the entry it was folded under when another message of the same conversation stands for it.

## Fields

- `id`: `requiredText()`
- `kind`: `oneOf(DebriefKind)`
- `prompt`: `text()`
- `allowedAnswers`: `listOf(DebriefAction)`
- `itemId`: `optionalText()`
- `decisionId`: `optionalText()`
- `incidentId`: `optionalText()`
- `state`: `oneOf(DebriefState, 'Held')`
- `rank`: `optionalNumber()`
- `heldAt`: `time({ required: true })`
- `shownAt`: `time()`
- `answeredAt`: `time()`
- `answer`: `optionalOneOf(DebriefAction)`
- `cardId`: `optionalText()`: the live Debrief card showing it, null when none; kept so it can be withdrawn after a restart. Added by workstream D.
- `coveredBy`: `optionalText()`: the held entry of a later (or more severe) message in the same conversation that stands for this one too; set when this entry was folded under it and marked Superseded (column `covered_by`). Added by R1; see [DebriefService](../debrief/DebriefService.md).
