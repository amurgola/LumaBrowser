# FakeDebriefInput

`extensions/personal-hub/assistant/fakes/FakeDebriefInput.js`

Fake DebriefInput: listen(card) waits until the test calls choose(actionId, input) (or answers with what was scripted for listen), and stop() resolves a pending listen with null. Refuses a choice the card does not offer.

## Construction

`constructor(options = {})`

## Methods

- `listen(card)`
- `choose(actionId, input = null)`: The user's answer to the card being listened to.
- `stop()`

Stands in for [DebriefInput](../debrief/DebriefInput.md). It is for tests and for building against before the real class exists; nothing in the app uses it.
