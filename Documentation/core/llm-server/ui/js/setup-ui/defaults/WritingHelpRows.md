# WritingHelpRows

`core/llm-server/ui/js/setup-ui/defaults/WritingHelpRows.js`

The "Writing help" rows of the Defaults card ([DefaultsCard](DefaultsCard.md)): it loads the choice the rows show and saves a change the moment it is made. It is its own setting, outside the launch payload, so a save never restarts the server. Without the editor service there is nothing to show, so the card draws no rows ([DefaultsCardRows](DefaultsCardRows.md) asks it for its rows).

## Methods

- `WritingHelpRows.TOGGLE_ID` (`defaultWritingHelp`) and `MODEL_ID` (`defaultWritingModel`): the ids of the switch and the model select.
- `constructor(setting = new WritingHelpSetting())`: `setting` is a [WritingHelpSetting](../../setup/WritingHelpSetting.md).
- `load()`: reads the choice and the model list.
- `view()` -> `{ enabled, model, waitsForModel, models: [{ ref, label }] }`, or `null` (no rows).
- `rows(rows, help)`: the switch and, while the help is on, the model select, as [DefaultsRows](DefaultsRows.md) entries; `[]` without the editor service.
- `owns(row)`: true for its two rows.
- `change(row, onSaved)`: saves the row's change at once, then calls `onSaved(saved)` with whether the save worked. The card redraws and shows its save note.

## Changes (2026-12-13, ResonantJs view)

`wire(onSaved)` became `rows`, `owns` and `change`: the card's view hands a changed row over instead of the rows binding listeners on the document.
