# WidgetDock

`core/dashboard/ui/js/WidgetDock.js`

The dock rail as a ResonantJs view over `#dbDock` in `dashboard.html`: one row
per live module and, under a "From extensions" heading (`.db-dock-section`),
one per extension widget; the empty note, the hidden-list toggle and the
placed marking. The dock is a bare `res-scope` island in the page chrome.

It is a direct child of `#dbRoot`, the second column of the page's grid, so it
runs the window's full height ([Dashboard renderer](../DashboardUi.md),
"Layout"). Its head row holds only the "Widgets" title: the fixed Live/Edit
control sits over that row's right end. The hidden-list toggle and the Refresh
button are in the foot, above the hint.

## Methods

- `new WidgetDock({ doc, catalog, grid, onAdd, onRefresh })`: `onRefresh` is
  the Refresh button.
- `mount()` -> this.
- `render()`: draws the rows from the catalog and the grid (live rows, then the
  extensions heading and rows with `.db-dock-ext`, `gs-w`/`gs-h` from the
  manifest size), the empty note ("No widgets yet..." or "Every widget is
  hidden..."), the toggle ("Show hidden (n)" / "Hide hidden widgets (n)", hidden
  when none), then `grid.armDragIn()`. The page calls it again whenever a card
  is placed or removed.
- `toggleShowHidden()`.

Rows carry `data-root-id`, `gs-w`/`gs-h`, the title, Add (not on hidden rows;
the keyboard alternative to drag-in) and Hide/Show. A placed row has
`db-placed`, "On board" (wins over "Hidden"), the Add button hidden and the
title "Already on the dashboard". A row's key includes its placed and hidden
state, so a change draws a fresh element: GridStack's drag-in skips elements it
already made draggable, and a freed row must become draggable again.
