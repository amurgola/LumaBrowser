# BoardColumnsSection

`extensions/personal-hub/ui/settings/BoardColumnsSection.js`

The Hub settings tab's board columns: an editable list (title, key, done flag,
"My part is done" flag, order) saved as one set, which the board widget's lanes and the task trackers'
status maps are built from.

## Behaviour

- One row per column: title, key, a Done checkbox, a `My part is done`
  checkbox (a task in such a column is someone else's now, in review say:
  the assistant stops offering it and counts it as finished for the user;
  the hint is in the checkbox's tooltip and the section's help line), Up / Down (disabled at the
  ends), Remove. `Add column` appends a blank row and focuses its title.
- A key that was never typed by hand follows the title as a slug
  (`slug('In Progress')` = `in-progress`); typing in the key field pins it.
- The rows are a keyed list in a `ResonantView` (mounted on
  `#ext-hub-colSection`): the inputs write to their row as you type, and
  reorder and remove move the row's own element, so edits and focus survive.
  Each row keeps `data-index`, its inputs `data-field` (`title`, `key`,
  `isDone`, `myPartDone`), its buttons `data-action` (`up`, `down`,
  `remove`). The key box also carries its key as the `value` attribute
  (`[data-field="key"][value="review"]` finds a column's row).
- `Save columns` sends
  `saveColumns([{ id?, key, title, sortOrder, isDone, myPartDone }])`
  in display order; blank rows are dropped and duplicate keys skipped. At
  least one column is required. The reply's columns (or the payload) go to
  `onSaved`, which the tab routes to the task-tracker section's status map.

## Methods

- `new BoardColumnsSection(tab, { onSaved })`.
- `columns()`: the loaded columns.
- `static slug(title)`.

## IPC

`listColumns`, `saveColumns(columns)`.
