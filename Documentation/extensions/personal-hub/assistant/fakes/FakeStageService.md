# FakeStageService

`extensions/personal-hub/assistant/fakes/FakeStageService.js`

Fake StageService: the card queue in memory with the contract's rules kept simple: a Now card goes on screen at once (Interrupted for Interrupt and OverdueDelegation, else Ruling) with its sound; Boundary cards wait until atBoundary (or show at once while the focus fake says Idle); a live card with the same dedupeKey is replaced. Emits CardQueued, CardResolved and StageChanged. Tests read cards (every card ever queued, by id).

## Construction

`constructor({ focus = null, ...options } = {})`: focus: a FocusSessionService (or its fake) or null (then the screen counts as Working).

## Methods

- `snapshot()`
- `enqueue(card)`
- `resolve(cardId, { actionId, input = null } = {})`
- `withdraw(cardId)`
- `atBoundary(kind)`
- `liveCards()`: Live cards in show order.

Stands in for [StageService](../focus/StageService.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
