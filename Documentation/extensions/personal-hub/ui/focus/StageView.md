# StageView

`extensions/personal-hub/ui/focus/StageView.js`

Picks what the focus screen shows and gives its one screen row (the `fxScreen` kinds of [FocusTemplates](FocusTemplates.md)): the off screen while the assistant is off (its title and the [AssistantOffNote](../widgets/AssistantOffNote.md) template), the card on screen when there is one (drawn by [CardView](CardView.md), with `In focus: <task>` above it while a session runs (the off-board session's typed title when it has no task), so the user knows where they return), else the running session ([SessionView](SessionView.md)), else the start offer ([TaskPicker](TaskPicker.md)). A snapshot that could not load shows `Focus is not available` and why. The page's view sends every event of the screen to `handle(name, item, event)`, which passes it to the view on screen.

## Methods

- `new StageView({ snapshot, task, inHand, unavailable, off, offTitle, offText, handlers, root })`; handlers: `answer(cardId, actionId, input)`, `act(name)`, `start({ taskId } | { title })`, `tasks()`, `openUrl(url)`, `now()`; root: the element the screen is drawn in.
- `row()` -> the screen row; `inFocusLine()` -> `In focus: <task>` above a card while a session runs, else `''`; `keys()`; `focusTarget(root)`.
- `EVENTS`: the events the screens' templates raise (`cardAction`, `openEvidence`, `submitInput`, `inputKey`, `choose`, `sessionAct`, `startOffer`, `startMatch`, `findInput`, `findKey`); `handle(name, item, event)`.
