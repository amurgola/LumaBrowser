# HeldEntries

`extensions/personal-hub/assistant/debrief/HeldEntries.js`

Reads what the debrief needs about each held item from the repositories it may read (the inbound item, its newest triage, its decision and its sender's contact) and the user's context order, and puts them in the RankHeld judgement's input shape. Any collaborator may be missing; its part then reads as null.

## Construction

`constructor({ items, triage, decisions, contacts, contexts })`: InboundItemRepository (I), TriageRepository (B), DecisionRepository (A), ContactPriorityRepository (A), and the Hub's ContextRepository (anything with `list()` in the user's order). All optional.

## Methods

- `rankingInput(debriefItems, cap)`: `{ held: [{ debriefItem, item, triage, decision, contact }], cap, contextOrder }`.
- `entryOf(debriefItem)`: one entry. The decision is the one the held item names, else the item's newest.
- `itemOf(itemId)`, `triageOf(itemId)`: the inbound item and its newest triage, or null.
