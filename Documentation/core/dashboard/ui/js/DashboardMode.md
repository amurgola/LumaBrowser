# DashboardMode

`core/dashboard/ui/js/DashboardMode.js`

Live and Edit modes, and the empty-grid hint (the texts name both live modules
and extension widgets). On a narrow screen (a phone, or a narrow window, as
`isNarrow()` says) there is no Edit mode: widgets are arranged on a
computer, and the empty-grid hint says so (`NARROW_HINT`).

## Methods

- `new DashboardMode({ chrome, grid, refreshDock, isNarrow? })`: `chrome` is
  the [DashboardChrome](DashboardChrome.md) it draws through; `isNarrow()`
  answers from the page's width query (default never narrow).
- `set(edit)`: Edit only when not narrow; `#dbRoot.db-edit`, the dock shown
  in Edit, the pill's `.active` segment, the subtitle (Edit only),
  `grid.setStatic(!edit)`, a dock refresh in Edit, then `syncEmpty`.
- `syncEmpty()`: `#dbEmpty` hidden when the grid has nodes; the hint text per
  mode (`EDIT_HINT`, `LIVE_HINT`, or `NARROW_HINT` in Live on a narrow
  screen).
- `isEdit()`.
