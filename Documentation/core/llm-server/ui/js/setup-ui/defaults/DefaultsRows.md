# DefaultsRows

`core/llm-server/ui/js/setup-ui/defaults/DefaultsRows.js`

The settings rows of the Chat defaults card and of the Frameworks card's option folds as entries [DefaultsTemplates](DefaultsTemplates.md) draws, and the handlers that work them. Open help is remembered, so it stays open when a card draws again.

## Methods

- Row builders (each entry has `key`, `kind`, `id`, `label`, `help`, `helpOpen`): `select({ id, label, options, value, help, disabled, formatId })` (`options` are res-options entries, groups included; a value none of them holds shows the first, as a plain select would), `segmented({ id, label, choices, value, help, fwOption, fwValue })` (`choices` become `{ key, rowId, value, label, title, active }`), `toggle({ id, label, checked, caption, help, note, hint, fwOption, fwValue })` (`note` is a build's `{ text, tone }`; `hint` the live words), `tune({ id, label, tuneRef, help })`.
- `static line(kind, key, fields)`: a quiet line between rows (`runsOn`, `note`, `caption`); `static grid(key, switches)`: the two-column grid of switch rows.
- `handlers({ find, onChange, onTune })`: the view handlers `settingHelp` (toggles a row's help), `settingChange` (a select or switch changed; the view already wrote its value), `settingPick` (a segmented position: `find(rowId)` gives the live row, `pick` moves it, then `onChange(row)`; the same position again does nothing) and `settingTune`.
- `static pick(row, value)`, `static find(lists, id)` (descends into a grid), `static values(lists)` (`{ id: checked or value }`, what [DefaultsForm](DefaultsForm.md) reads), `isHelpOpen(id)`.

## Globals

None.

## Changes (2026-11-22, framework refactor)

`segmented(..., controlAttrs)` and `toggle(..., controlAttrs)` take attributes for the control (the hidden input of a segmented picker, the checkbox); the Frameworks card tags its options with `data-fw-option` this way. One instance is shared as `ctx.rows`, so the click router's help toggles keep their open state in both cards.

## Changes (2026-12-13, ResonantJs view)

The string builders (`select`, `text`, `segmented`, `toggle`, `action` returning HTML) and `handleClick` are gone: the rows are data, the cards are views, and the help toggle is the `settingHelp` handler instead of a branch of [SetupClickRouter](../SetupClickRouter.md). One instance is still shared as `ctx.rows`, so open help survives a redraw of either card.

## Changes (2026-12-28, a hint's button)

A `toggle` entry also has `actionLabel`, `actionTitle` and `actionBusy`: the button a live hint offers on its row (raise the limit that blocks a RAM pin), drawn while `actionLabel` has words. `DefaultsRows.setAction(row, action)` puts `{ label, title }` on a row or takes it off (`null`). `handlers({ ..., onAction })` adds the view handler `settingAction`, which calls `onAction(row)`.
