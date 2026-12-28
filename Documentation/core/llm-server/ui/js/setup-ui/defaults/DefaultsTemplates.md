# DefaultsTemplates

`core/llm-server/ui/js/setup-ui/defaults/DefaultsTemplates.js`

The ResonantJs templates of a settings row in the Chat defaults card and the Frameworks card's option folds. A view lists rows with `res-use="setting" res-use-by="kind"` and registers `DefaultsTemplates.TEMPLATES`; the entries come from [DefaultsRows](DefaultsRows.md).

## Templates

| Name | Data | Drawn as |
|---|---|---|
| `setting:select` (and the plain `setting`) | `{ id, label, options, value, disabled, formatId, help, helpOpen }` | `.defaults-row`: label (`for` = id), a select (`res-options`, `data-format-framework` when `formatId`), the help |
| `setting:segmented` | `{ id, label, choices, value, fwOption, fwValue, help }` | `.defaults-row` with `.luma-segmented.defaults-seg[data-seg-for]` and a hidden input holding `id`, `value`, `data-fw-option`, `data-fw-value` (kept for the palette and the e2e suites) |
| `settingChoice` | `{ rowId, value, label, title, active }` | a `role="radio"` button, `active` class, `data-seg-value`; a click calls `settingPick` |
| `setting:toggle` | `{ id, label, checked, caption, note, noteWarn, hint, fwOption, fwValue, help }` | `.defaults-opt`: a `luma-switch` checkbox, the name, the caption, the build's note (`.fw-option-note`, `is-warn`) and the live hint (`.defaults-caption-hint`) |
| `setting:tune` | `{ id, label, tuneRef }` | `.defaults-row` with the "Tune this model…" button (`data-tune-model`), calling `settingTune` |
| `setting:runsOn` | `{ text, missing }` | `#defaultsRunsOn.defaults-runs-on` (`is-missing`) |
| `setting:note` | `{ text }` | `.models-default-note` |
| `setting:caption` | `{ caption, note, noteWarn }` | `.fw-option-caption`, under a custom framework choice |
| `setting:grid` | `{ switches }` | `.defaults-opt-grid` listing its switch rows |
| `foldChip` | a string | `span.fold-chip` |

Every row with `help` gets a "?" button (`.defaults-help-btn`, `data-help-for`, `aria-expanded`, `aria-controls`) calling `settingHelp`, and the help under the row (`#<id>Help`, trusted HTML) shown while `helpOpen`. A select or segmented row without help keeps the column with a spacer.

Spacing (`setup.css`): a `.defaults-row` has 6px under it and a switch inside `.defaults-opt-grid` takes the grid's gap. A switch listed on its own in a fold body (the helper model and writing help rows of "More settings") gets `--space-3` above and below (`.setup-fold-body > .defaults-opt`), so it sits evenly apart from its neighbours and from the rows it unfolds.

## Globals

None.

## Changes (2026-12-28, a hint's button)

`TOGGLE` draws a small button after the switch's label while the row's `actionLabel` has words (`data-hint-action` is the row id, the tooltip is `actionTitle`, `actionBusy` disables it); a click calls `settingAction`.
