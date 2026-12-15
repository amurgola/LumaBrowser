# DashboardTabs

`core/dashboard/ui/js/DashboardTabs.js`

The Dashboard's tabs: the widget grid first ("Overview"), then one tab per
full-area page an active extension contributes (manifest `dashboard.pages`,
listed by `dashboardAPI.widgets.listLive` as `extensionPages`). With no
pages the strip (`#dbTabs`) stays hidden and the Dashboard is the grid
alone, as before.

- A page's module is served and loaded like an extension widget
  ([ExtensionWidgetMount](ExtensionWidgetMount.md)): an ES module at
  `/llm-ui/ext/<id>/<path>` whose default export has `mount(root, host)`,
  returning a dispose function. It is mounted the first time its tab is
  shown, into `#dbPages > .db-page-view[data-page] > .db-page-root`
  ([DashboardChrome](DashboardChrome.md) `pageHost`), and kept while the user
  switches tabs.
- While a page shows, `#dbRoot` has `db-on-page`: the grid, its dock, the
  Live/Edit control and the helper line are hidden.
- The open tab is kept in the page's `sessionStorage` (`dashboard.tab`) and
  restored when the tab reloads; without one, a link may name a tab in the
  hash (`#ext:<extensionId>:<pageId>`). An unknown one leaves the grid. The
  address is never written. (A history write used to make the tab's load
  guard, [InternalTabLoader](../../../shell/InternalTabLoader.md), reload the
  Dashboard five seconds later, seen live on 2026-11-28; that was fixed there
  on 2026-11-29. The session memory stays, so a reload for any other reason
  still comes back to the open tab.)
- A page's host ([ExtensionWidgetHost](ExtensionWidgetHost.md)) has
  `showPage(id, params)` (the same extension's pages only) and
  `onShown(cb)`, which hears the params each time the page is shown; a
  widget's host has `showPage` only.

## Methods

- `new DashboardTabs({ chrome, win, api, catalog, onGrid? })`: the strip,
  `db-on-page` and the page views are drawn through `chrome`, a
  [DashboardChrome](DashboardChrome.md); a page mounts into
  `chrome.pageHost(pageId)`.
- `start()`: draws the strip and shows the tab kept for the session (or
  named in the hash).
- `render()`: the strip again after the catalog changed (a page that went
  away falls back to the grid).
- `show(tabId, params?)` -> whether it exists (`'grid'` for the grid).
- `onShown(pageId, cb)` -> detach; `hostFor(extensionId, pageId?)` -> the
  page navigation a module's host carries; `current()`.
