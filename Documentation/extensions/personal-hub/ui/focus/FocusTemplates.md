# FocusTemplates

`extensions/personal-hub/ui/focus/FocusTemplates.js`

The markup of the focus screen as ResonantJs templates (`TEMPLATES`), registered on the one view of [HubFocusPage](../pages/HubFocusPage.md). The look is [FocusStyles](FocusStyles.md)' `hub-fx-*` classes; nothing here holds data.

## Screens

The page's screen is a list of one row drawn with `res-use="fxScreen" res-use-by="kind"`; [StageView](StageView.md) gives the row.

| Template | Row | What it shows |
|---|---|---|
| `fxScreen:off` (`OFF`) | `{ title, offText }` | the quiet title and the [AssistantOffNote](../widgets/AssistantOffNote.md) template (`assistantOff`) |
| `fxScreen:unavailable` (`UNAVAILABLE`) | `{ hint }` | `Focus is not available` and why |
| `fxScreen:session` (`SESSION`) | [SessionView](SessionView.md)`.row()` | the task, where it lives, the timer line, the actions (`fxSessionAction`) |
| `fxScreen:card` (`CARD`) | [CardView](CardView.md)`.row()` | `section.hub-fx-card` whose children are the card's parts (`fxPart:<kind>`) |
| `fxScreen:picker` (`PICKER`) | [TaskPicker](TaskPicker.md)`.row()` | the offer, the find field and its matches (`fxMatch`, `fxMatch:hint`) |

## Pieces

- Card parts: `fxPart:label`, `fxPart:title`, `fxPart:lines` (`fxLine`), `fxPart:why`, `fxPart:evidence` (`fxEvidence`: source, text, `Open`), `fxPart:actions` (`fxAction` with its keycap, `fxAction:plain` without, chosen by the row's `keycap`), `fxPart:corrections` (`fxCorrection`).
- Inputs: `fxPart:Choice` (`fxChoice` buttons), and for `Time`, `Duration` and `Text` the field part `fxPart:<Kind>` (with its `Set` or `Save` button) and `fxPart:<Kind>Bare` (without, when an action carries the text), made by `_fields()`. The field is `#hub-fx-input`, bound two-way to the part's `value`.
- `DIGEST_HEADING`: the `Latest digest` heading [HubFocusPage](../pages/HubFocusPage.md) mounts in its digest slot (a view of its own) when the start offer has a digest under it.
- Events, all answered through [StageView](StageView.md)`.handle`: `sessionAct`, `cardAction`, `openEvidence`, `submitInput`, `inputKey`, `choose`, `startOffer`, `startMatch`, `findInput`, `findKey`; the off note's `openAssistantSettings`.

The ids, classes and `data-*` hooks are the ones the screen had before (the e2e suite `hub-assistant` selects on `.hub-fx-card[data-kind]`, `[data-action]`, `[data-act]`, `#hub-fx-find`, `#hub-fx-input`, `.hub-fx-submit`, `.hub-fx-match.is-off-board`).
