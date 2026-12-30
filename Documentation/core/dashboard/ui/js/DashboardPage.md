# DashboardPage

`core/dashboard/ui/js/DashboardPage.js` (started by `core/dashboard/ui/js/entry.js` on DOMContentLoaded)

The Dashboard tab page: builds the parts, wires the grid, controls and tab
lifecycle, then restores the saved arrangement and the open tab
([DashboardTabs](DashboardTabs.md): the grid, and a tab per page an
extension contributes).

## Methods

- `new DashboardPage(win, doc)`; `start()`:
  1. Environment check, else [FatalNotice](FatalNotice.md): no `dashboardAPI`
     ("This page must run inside LumaBrowser's Dashboard tab."), `file:` protocol
     ("...Enable the REST API in Settings..."), no `GridStack` or no
     `Resonant` ("Dashboard assets failed to load...").
  2. Builds the page chrome ([DashboardChrome](DashboardChrome.md), mounted
     first), the catalog, grid, saver, cards, tasks, tabs, mounts (given the
     tabs, so a widget can open its extension's pages), dock and mode.
  3. Grid events: `dropped` swaps the drag clone for a real card at the drop
     position; `change` refreshes the cards' reading order and schedules a
     save; `added` syncs the empty hint;
     `removed` disposes mounts, forgets the cards, redraws the dock and saves.
  4. Controls: the Live/Edit pill and the tabs are the chrome's handlers, dock
     Refresh and the hidden-list toggle the dock's own; the page wires
     the width query `NARROW_QUERY` (`(max-width: 640px)`, through
     `win.matchMedia`): narrowing while in Edit goes back to Live, and the
     empty-grid hint follows the width. The mode reads it through
     `isNarrow`, so a narrow screen never opens in Edit, an empty grid
     included.
  5. Lifecycle: hiding the tab or `pagehide` flushes the save; showing it
     remounts stale widgets.
  6. `onPinned` (pin from chat): re-list, then place at the host's position.
  7. Restores the layout (unknown chains become tombstones), sets Live mode, or
     Edit when the layout is empty, wires task events and badges, then starts
     the tabs (the tab the hash names comes back).
- `addWidget(rootId, pos)`: one card per entry (live or extension, the card
  kind from the catalog); an extension widget placed without a size takes its
  manifest's `w`/`h`; mounts it, re-renders the dock, syncs the empty hint and
  refreshes badges. An entry the catalog no longer lists (deleted artifact,
  disabled extension) becomes a tombstone.
- `refreshDock()`: re-lists the catalog, renders the dock and the tab strip.

## Globals

Reads `win.dashboardAPI`, `win.GridStack`, `win.location`; listens on
`document` (visibilitychange) and `win` (pagehide).

## Writing help (2026-12-23)

`start` calls `_wireWritingHelp`, which watches the document with [WritingHelp](../../../llm-server/ui/js/editor/WritingHelp.md): the page's own text boxes and the widgets' that are marked `data-writing-help` get the app's text editor when written in. `dashboard.html` loads `/llm-ui/css/text-editor.css` for its layers.

## Dropdowns (2026-12-30)

`start` installs [SelectMenu](../../../llm-server/ui/js/select/SelectMenu.md) on the document: every select of the page, of the extension widgets and of the extension pages opens the app's own list. Selects a model wrote into a live widget (`.cm-live-root`) keep the system's.
