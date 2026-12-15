# CardInputView

`extensions/personal-hub/ui/focus/CardInputView.js`

The typed input a card may ask for, the same on every card and prefilled with the card's `suggested` value. It gives the card's input part, which [FocusTemplates](FocusTemplates.md) draws (`fxPart:Choice`, `fxPart:Time`, `fxPart:Duration`, `fxPart:Text`, and `fxPart:<Kind>Bare` without a submit button); the field is bound two-way to the part's `value`, so what is typed is read from the part, never from the element. Enter in the field submits.

| Kind | Field | Sent as |
|---|---|---|
| Time | `input type=time` (a suggested ISO time is shown in the local clock) | the ISO time of the next moment the local clock shows it (today, or tomorrow when passed) |
| Duration | a number field with `minutes` | a number of minutes above 0 |
| Text | a text field | the trimmed text (may be empty) |
| Choice | one button per option | the option id |

The submit button reads `Set` (time, duration) or `Save` (text), and is the primary when the card has no primary action. With `withButton: false` the field has no submit button (Enter still submits): [CardView](CardView.md) leaves it out on the end note of a session on a board task, whose primary action carries the note. `typedText()` is what is typed in a text field now, trimmed (null for every other kind), which CardView sends with the card's actions.

## Methods

- `new CardInputView({ input, submit, primary, withButton = true, now })`; `part()` -> the input part (`{ key: 'input', kind, label, placeholder, ariaLabel, value, submitLabel, submitPrimary }`, or for a choice `{ kind: 'Choice', label, groupLabel, options: [{ id, label, primary }] }`), `focusTarget(root)` (the field `#hub-fx-input`, null for a choice), `typedText()`.
- The part's events, passed on by [CardView](CardView.md): `submitInput()` (the Set or Save button), `inputKey(part, event)` (Enter submits), `choose(option)`.
- `static clockOf(suggested)` -> `HH:MM` or `''`; `static nextTimeAt(clock, now)` -> ISO.
