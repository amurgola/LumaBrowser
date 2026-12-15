# TapDebriefInput

`extensions/personal-hub/assistant/debrief/TapDebriefInput.js`

The tap way to answer a card, a [DebriefInput](DebriefInput.md): `listen(card)` waits until the user taps one of the card's choices (`choose(actionId)`), or types its input and confirms it (`choose('input', value)`). A choice the card does not offer is refused. A new `listen` replaces one still pending, which resolves null; `stop()` resolves a pending listen with null.

## Methods

- `listen(card)`
- `choose(actionId, input = null)`: the user's tap on the card being listened to.
- `stop()`
