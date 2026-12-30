# TabEntry

`core/browser/tab-view/TabEntry.js`

One browser tab's live state. `TabViewManager.getEntry(id)` returns it, and many
callers (TabManager, TabPreviewManager, On Demand, the dashboard) read its fields.

## Fields

`id`, `view`, `webContents`, `partition`, `silent`, `kind`, `pinned`, `keepAlive`,
`hidden`, `hostId` (the window the view is drawn in, [TabHosts](TabHosts.md); 0 is the main window), `viewSize` (`{ width, height }` while a remote viewer has sized the view, [TabLayout](TabLayout.md); else null), `url`, `title` (the page's), `customTitle` (the user's own name for the tab, `''` for none, [TabNaming](TabNaming.md)), `loading`, `canGoBack`, `canGoForward`, `zoomLevel`,
`createdAt`, `openerTabId` (the tab whose page opened this one, else null),
`lastNavigatedAt`, `lastActivatedAt` (set when the tab is brought to the front;
the AI chat offers the page the user was just on), `chromeHoldsKeyboard` (the chrome asked for the keyboard
before the tab's first page arrived, [TabActivation](TabActivation.md)), `editorKeys` (a code editor on this app page has the keyboard, so
the page keeps an editor's key chords, [Accelerators](../Accelerators.md)), `transient` (what the tab shows only lives while the app
runs, such as a project preview on a local port: never restored with the session, never offered by reopen closed tab), `lastHttpStatus`, `favicon`,
`history` (last 50 visits),
`consoleLogs`, `dialogHandler` (set by TabManager's dialog handling), `signInReports` (a Map of reporter ->
`{ reason }` while a detector reports this persisted tab signed out, kept by [SignInFlags](SignInFlags.md)).

Tab-layer internals that tests and the tab layer read: `_nav` (navigation
generations), `_errorPageFor` (the failed URL while the error page shows),
`_renderedSourceUrl` (file URL of an inline-rendered CSV), `_crashedAt`.

## Methods

- `new TabEntry({ id, view, partition, url, title, customTitle, kind, silent, pinned, keepAlive, hidden, openerTabId, hostId, transient })`.
- `applyNavEvent(kind, payload)` runs [NavigationGenerations](NavigationGenerations.md)`.decide`
  against `_nav`, stores the next state and returns the decision.
- `hasShownPage()`: false until the tab's first page, or the error page standing in for it, has committed.
- `isInternal()`, `isAutomation()` (see [TabKinds](TabKinds.md)).
- `isInStrip()`: not silent and not hidden.
- `isRegularBrowsing()`: not silent, not internal, not automation.
- `isMovable()`: a regular browsing tab in the strip that is not pinned; only these
  move between windows.
