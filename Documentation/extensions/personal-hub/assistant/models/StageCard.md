# StageCard

`extensions/personal-hub/assistant/models/StageCard.js`

The one card contract for everything that can appear on the single focus screen (P14): an interrupt, a ruling request, a debrief item, a delegation prompt, an overdue hand-off, a resurfaced task, the end note, the next-task offer. Workstream C draws every card the same way; the others only produce cards and handle the action the user picks (CardResolved, filtered by producer). A card says what it is, its title, body lines and evidence, why the user is seeing it, its actions (at most one primary), an optional typed input, when it is delivered and with which sound, what it links to (itemId, taskId, incidentId, delegationId, rulingRequestId, debriefItemId, decisionId), its rank among cards of its kind, and whether it carries the one-tap correction of a decision. Constructing one enforces the calm-screen rule: a card delivered Now sounds (break-in or ruling), a card delivered at a boundary is silent.

## Fields

- `id`: `requiredText()`
- `kind`: `oneOf(StageCardKind)`
- `producer`: `oneOf(CardProducer)`
- `title`: `text()`
- `lines`: `listOf()`
- `evidence`: `listOf(Evidence)`
- `why`: `text()`. "Why am I seeing this": the ruling or the reason that produced it, in plain words.
- `actions`: `listOf(CardAction)`
- `input`: `record(CardInput)`
- `delivery`: `oneOf(Delivery, Delivery.BOUNDARY)`
- `sound`: `oneOf(Sound, Sound.NONE)`
- `links`: `object()`. The ids the card links to; the stage's end-note card (producer Focus) carries `sessionId` and `taskId`.
- `correction`: `flag(false)`. Whether the card carries the one-tap correction of the decision in links.decisionId. StageService adds the one that can apply: "This should have waited" on a card delivered Now, "This should have interrupted" on a card delivered at a Boundary. `CORRECTION_ACTIONS` keeps both ids.
- `rank`: `number(0)`
- `state`: `oneOf(CardState, CardState.QUEUED)`
- `dedupeKey`: `text()`. Cards with the same key replace each other instead of stacking (one card per resurfaced task, for example).
- `createdAt`: `time({ required: true })`
- `resolvedAt`: `time()`

## Construction

`constructor(values = {})`

## Methods

- `static showOrder(a, b)`: Display order across cards: by kind (StageCardKind.ALL), then rank (lower first), then age.
