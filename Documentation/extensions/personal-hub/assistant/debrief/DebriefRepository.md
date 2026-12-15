# DebriefRepository

`extensions/personal-hub/assistant/debrief/DebriefRepository.js`

Plain queries over hub_assistant_debrief: the held queue. Items still held (oldest first, so nothing is lost when ranking fails), items shown and not answered yet, an item by the inbound item it holds or the decision that held it, and recording a rank, a showing, an answer, a move into a digest, that a later decision superseded it, or that another entry of the same conversation covers it.

Table: `hub_assistant_debrief`, rows as `DebriefItem`; `cardId` in `card_id`, `coveredBy` in `covered_by`.

## Methods

- `listHeld()`
- `listShownUnanswered()`
- `openForItem(itemId)`: The held or shown entry of an inbound item, or null.
- `setRank(id, rank)`
- `markShown(id, at)`
- `markHeld(id)`: Back to held: shown but not answered by the next boundary.
- `markAnswered(id, answer, at)`
- `openForItems(itemIds)`: The held or shown entries of any of these inbound items, oldest held first (added by R1: the entries of one conversation).
- `coveredBy(id)`: The entries folded under one entry (added by R1).
- `markCovered(id, coveredBy)`: Superseded, `coveredBy` set and its card id cleared: another entry of the same conversation stands for it (added by R1).
- `openForDecision(decisionId)`: The held or shown entry a decision put in the debrief, or null.
- `markDigested(id)`
- `markSuperseded(id)`
