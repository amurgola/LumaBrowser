# DashboardChrome

`core/dashboard/ui/js/DashboardChrome.js`

The Dashboard's page chrome as one ResonantJs view over `#dbRoot` in
`dashboard.html`: the root's mode classes (`db-edit`, `db-on-page`), the
Live/Edit pill's `.active` segment, the tab strip `#dbTabs` (hidden without
pages), the Edit-only subtitle `#dbSub`, the empty-grid hint `#dbEmpty`, the
dock's visibility and the extension page views in `#dbPages`. The grid and the
dock are bare `res-scope` islands: GridStack and
[WidgetDock](WidgetDock.md) draw them.

## Methods

- `new DashboardChrome(doc, { showLive, showEdit, showTab })`: the handlers the
  pill and a tab click call (`showTab(tab)` gets the tab row, `tab.pageId`).
- `mount()` -> this.
- `set(values)`: sets state and draws at once. State: `edit`, `onPage`,
  `emptyShown`, `emptyHint`, `tabs` (rows `{ key, pageId, title, active }`),
  `tabsShown`, `pageViews` (rows `{ key, pageId, shown }`).
- `pageHost(pageId)`: the element a page module mounts into, or null: the
  `.db-page-root` inside `#dbPages > .db-page-view[data-page]`. It is a bare
  `res-scope` inside the row rather than the row itself, because a row's own
  `res-scope` does not keep the row's fill out of its content: drawing the
  views again would evaluate the page's bindings against the chrome's row
  (seen live on the Hub's People page, whose `shown === 'blank'` pane was
  hidden). `css/dashboard-page.css` gives it the view's flex column, so the
  page lays out as before.

Used by [DashboardMode](DashboardMode.md) and [DashboardTabs](DashboardTabs.md);
built by [DashboardPage](DashboardPage.md).
