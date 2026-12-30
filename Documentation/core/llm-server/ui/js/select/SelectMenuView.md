# SelectMenuView

`core/llm-server/ui/js/select/SelectMenuView.js`

The shared dropdown list as it is drawn: one element (`.luma-select-menu`, `popover="manual"`) holding a
[ResonantView](../resonant/ResonantView.md) with an optional filter box, the option rows under their group headings,
a "No matches" line and the highlighted option's note. [SelectMenu](SelectMenu.md) tells it what to show and where.

It has no handlers: SelectMenu takes the list's events at the window, before the page hears them, and asks the view
which row an element belongs to (`keyAt`). That, the filter box's text and the measuring are the direct DOM work of
this view (layout and focus work, kind 7 in [UI exceptions](../../../../../ui/UiExceptions.md)).

## Templates

| Template | Draws |
|---|---|
| `selectRow` | An option: `.luma-select-menu-row` with `is-active` (the cursor), `is-selected`, `is-disabled`, `is-grouped`, its label and the check of the selected one; `role="option"` |
| `selectRow:group` | A group heading, `.luma-select-menu-group` |
| `selectEmpty` | "No matches" |

State: `rows`, `filterShown`, `filterLabel`, `activeId` (for `aria-activedescendant`), `note`, `noteShown` (true
whenever one of the rows has a note, so the list keeps its height as the cursor moves).

## Methods

- `show(parent, { rows, filterShown, label })`, `hide()`, `isShown`, `showFilter()` (for a list whose options grew
  while it was open).
- `setRows(rows)`: rows from [SelectMenuRows](SelectMenuRows.md), copied (a view makes what it is given live).
- `setActive(key, { scroll = true })`: the cursor and the note; scrolls the row into view.
- `keyAt(node)`: the key of the option row an element is in, or `''`.
- `measure()`: the list's natural `{ width, height }`. `place(placement)`: applies what
  [SelectMenuPlacement](SelectMenuPlacement.md) returned.
- `input` (the filter box), `list` (the list, which takes the focus when there is no filter box), `contains(node)`.

The look is in `core/llm-server/ui/css/luma-components.css` ("Select"): a level 2 surface (`--surface-pop`,
`--shadow-pop`), rows with the `--bg-elevated` cursor, the accent only on the check of the selected option.
