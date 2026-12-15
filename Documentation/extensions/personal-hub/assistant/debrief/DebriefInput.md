# DebriefInput

`extensions/personal-hub/assistant/debrief/DebriefInput.js`

Base of a way to answer a card (workstream D): taps on the card's choices today, voice later, without touching the queue logic. The stage hands the card on screen to the input; the input hands back the user's choice.

Implementations: [TapDebriefInput](TapDebriefInput.md). [DebriefAnswerLoop](DebriefAnswerLoop.md) drives any input against the cards on screen; a test shows a second, spoken input answering the same queue with nothing in the queue changed.

## Contract

```text
Contract (frozen):
  listen(card) -> Promise<{ actionId, input } | null>: resolves with one of card.actions' ids (or 'input' with the
    typed value in input) once the user answered, or null when stop() was called first.
  stop(): stops listening; a pending listen resolves null.
Never: answers on its own, or picks an action the card does not offer.
```

## Methods

- `listen(card)`
- `stop()`
