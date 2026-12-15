# DebriefAnswerLoop

`extensions/personal-hub/assistant/debrief/DebriefAnswerLoop.js`

Answers the debrief and ruling cards on the focus screen one at a time through any [DebriefInput](DebriefInput.md) (taps today, voice later): hands the card on screen to the input, and resolves it on the stage with the answer, which reaches the queue through CardResolved like any other answer. It knows only the DebriefInput base, so a new input touches nothing in the queue.

It reads `StageService.snapshot().card` and only answers cards whose producer is Debrief (Debrief and Ruling cards); it stops when no such card is on screen, when the input resolves null (stopped), or when the stage still shows the card just answered.

## Construction

`constructor({ stage, input })`: stage: StageService (C); input: a DebriefInput.

## Methods

- `run()`: answers until done. -> `[{ cardId, actionId, input }]`.
- `stop()`: stops the input, which ends the loop.
