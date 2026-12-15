# StageCardRepository

`extensions/personal-hub/assistant/focus/StageCardRepository.js`

Plain queries over hub_assistant_cards: the cards of the one focus screen, each stored whole as JSON beside the columns it is looked up by (kind, producer, state, delivery, dedupe key). The cards still to show (queued or showing), a live card by dedupe key, and marking a card resolved or withdrawn with the action picked.

## Construction

`constructor(db)`: db is the extension's DatabaseService.

## Methods

- `get(id)`
- `save(card)`: Updates the card with this id, or inserts it.
- `listLive()`: Queued and showing cards in the order the screen shows them.
- `liveByDedupe(dedupeKey)`: The live card with a dedupe key, or null.
- `close(id, { state, actionId = null, inputValue = null, at })`: state: Resolved or Withdrawn; actionId and inputValue are what the user picked (null for a withdrawal).
- `outcomeOf(id)`: { card, actionId, inputValue } of a closed card, or null.
- `static hydrate(row)`
