# TabViewManager

`core/browser/TabViewManager.js`

Owns every browser tab as a WebContentsView inside the main BrowserWindow or a
window a tab was dragged out into (see [TabWindows](../../app/window/TabWindows.md)).
One registry and one strip order span every window, so automation, history and the
chat see every tab wherever it is drawn. Each renderer is only a positioning surface: it reports the content-area bounds and
renders the strip from tab events. TabManager (automation) reads tabs from here,
NetworkInterceptor attaches per view, and extensions follow tab lifecycle
through BrowserService.

The class is a facade (an EventEmitter) over small single-purpose classes in
[tab-view/](tab-view/); it holds no logic of its own beyond delegation.

## Construction

`new TabViewManager(mainWindow, { preloadPath, networkInterceptor, chromeExtensionService, adblockerService, db, faviconCache })`.
All dependencies except `mainWindow` are optional. Construction registers the
renderer IPC ([TabViewIpcController](tab-view/TabViewIpcController.md)), so
build exactly one per window.

Public fields: `mainWindow`, `preloadPath`, `networkInterceptor`,
`chromeExtensionService`, `adblockerService`, `db`, `faviconCache`, `downloads`
([DownloadManager](DownloadManager.md)). Read-only state getters: `tabs`
(Map id -> [TabEntry](tab-view/TabEntry.md)), `order` (strip order of ids),
`activeTabId`, `currentBounds`, `recentlyClosed`, `reservedPartitions`.

Statics: `SHARED_PARTITION` (`persist:main`), `AUTOMATION_KINDS`, `INTERNAL_KINDS`
(see [TabKinds](tab-view/TabKinds.md)), `MAIN_WINDOW_ID` (0, see [TabHosts](tab-view/TabHosts.md)).

`activeTabId`, `getActiveTabId()`, `currentBounds`, `boundsChanged` and `tabSwitched`
keep meaning the main window: the overlays, the tab preview, On Demand and
automation all live there.

## Methods

Lifecycle and strip ([TabLifecycle](tab-view/TabLifecycle.md), [TabActivation](tab-view/TabActivation.md), [TabLayout](tab-view/TabLayout.md)):

- `createTab(url = 'https://duckduckgo.com', options)` returns the serialized tab.
  Options: `silent`, `hidden`, `keepAlive`, `activate` (default true unless silent
  or hidden), `kind` (`user`, `cdp`, `llm`, `dashboard`), `partition`, `pinned`,
  `title`, `preloadPath`, `index`, `openerTabId`, `windowId` (the window to open
  in; without it a tab opened from a page joins its opener's window, else the main
  one; silent, hidden, pinned, internal and automation tabs are always the main window's).
- `closeTab(tabId)`: refuses pinned tabs; opens a start-page tab first when it is
  the main window's last regular strip tab (a detached window closes with its last
  tab instead); hides persisted tabs instead of destroying them.
- `closeTabInternal(tabId)`: destroys, bypassing pinned and last-tab rules (LLM tab teardown).
- `createTab(url, options)`: options as TabLifecycle's plus `userPinned`; a pinned tab without an index
  joins the pinned block, any other tab given an index lands after it ([TabPinning](tab-view/TabPinning.md)).
- `setTabPinned(tabId, pinned)`: the user's Pin tab / Unpin tab.
- `renameTab(tabId, name)`: the user's own name for a tab ([TabNaming](tab-view/TabNaming.md)).
- `pictureInPictureState(tabId)`, `togglePictureInPicture(tabId)` ([TabPictureInPicture](tab-view/TabPictureInPicture.md)).
- `openBlockedPopup(tabId, index)`, `allowPopups(tabId)`: the address bar's blocked pop-up menu
  ([PopupGate](tab-view/PopupGate.md)).
- `reopenClosedTab(windowId = 0)`, `moveTab(tabId, toIndex)` (clamped to the tab's pin block), `switchToTab(tabId)`,
  `showTab(tabId)`, `cycleTab(delta, windowId = 0)`, `selectTabByIndex(n, windowId = 0)`
  (n <= 0 is the last tab), `setBounds(bounds, windowId = 0)`, `destroyAll()`.
- `focusChrome(windowId = 0)`, `focusPage(windowId = 0)`: move the keyboard to the window's chrome (its address
  bar) or back to its active page. The chrome keeps it while a new tab's first page arrives
  ([TabActivation](tab-view/TabActivation.md)).
- `setTabViewSize(tabId, size)`: sizes one tab's view to a remote viewer's window
  (`{ width, height }`, Tab Share's interact guests) without resizing the window; null gives the tab
  the content area back. The view never grows past the content area
  ([TabLayout](tab-view/TabLayout.md)). `{ success }` or not found. Every tab switch
  (`windowTabSwitched`) runs `TabLayout.refitBackground()`, and a silent tab is laid out as it is
  created (`tabCreated`), since it is never activated and nothing else would size its page, and
  again whenever it navigates (`tabNavigated`): a viewport told to its page while the window
  sizes nothing goes with that page's renderer. A hidden persisted tab is placed again on
  `tabNavigated` as well, which is how a tab restored at start is first told its viewport.
- `layoutTab(tabId)`: puts a tab's view back where the layout wants it, for a caller that moved it
  ([TabPreviewManager](TabPreviewManager.md), [TabScreenshot](tab-manager/TabScreenshot.md)).
- `freeViewport(tabId)`: stops telling a silent or hidden tab's page its viewport
  ([TabLayout](tab-view/TabLayout.md) `stopTelling`), for a caller that gives its view a real size
  (TabScreenshot on the [CaptureStage](tab-manager/CaptureStage.md)); `layoutTab` tells it again.

Windows ([TabHosts](tab-view/TabHosts.md), [TabTransfer](tab-view/TabTransfer.md)):

- `addWindow(window)` -> window id; `removeWindow(windowId)` (the window is closing:
  persisted tabs go back to the main window hidden, the rest close and can be
  reopened); `hasWindow(windowId)`, `getWindow(windowId)` (live window or null).
- `moveTabToWindow(tabId, windowId, { index, activate = true })` -> `{ success, windowId }`
  or `{ success: false, error }`; only movable tabs ([TabEntry](tab-view/TabEntry.md) `isMovable`).
- `isChromeSender(webContents)`: true only for a window's browser chrome (index.html); the vault answers no one else.
- `windowOfTab(tabId)`, `windowIdOfTab(tabId)`, `windowIdForSender(webContents)`
  (a window's chrome renderer -> its id, anything else -> 0), `activeTabIdIn(windowId)`,
  `getWindowTabs(windowId)` (serialized strip tabs), `resyncWindow(windowId)` (replays
  a window's tabs to a reloaded renderer).

Persisted tabs ([PersistedTabs](tab-view/PersistedTabs.md), [KeepAliveSweep](tab-view/KeepAliveSweep.md)):

- `setTabPersistence(tabId, persist)`, `getPersistedTabs()`, `restorePersistedTabs()`,
  `startKeepAliveSweep({ initialDelayMs, intervalMs })`, `stopKeepAliveSweep()`,
  `activatePersistedTabs()`.
- `reportSignInNeeded(tabId, { reporter, reason })`, `clearSignInNeeded(tabId, reporter)`: a detector's
  sign-in flag on a persisted tab ([SignInFlags](tab-view/SignInFlags.md)); the strip's persisted-tabs
  button turns red while any is held.

Restore tabs on restart ([SessionTabs](tab-view/SessionTabs.md)):

- `getSavedSession()`: `{ tabs: [{ url, title, pinned }], activeIndex }` from the last session, or `null` when the
  preference is off or nothing was saved.
- `getSavedPinnedTabs()`: with the preference off, the last session's pinned tabs (`[]` when it is on).
- `sealSession()`: snapshots the strip and stops recording; `destroyAll()` calls it first.

Navigation and page tools ([TabLoader](tab-view/TabLoader.md), [TabHistory](tab-view/TabHistory.md), [TabZoom](tab-view/TabZoom.md), [TabPageTools](tab-view/TabPageTools.md)):

- `navigate(tabId, url)` -> `{ success, data: { navigatedTo, loaded, finalUrl, title, httpStatus?, redirected?, loadError?, loadState? } }`.
- `chromeNavigation(step, tabId, ...rest)`: a navigation the window's chrome asked for (address bar, back,
  reload, a bookmark). `step` is `'navigate'`, `'reload'`, `'goBack'`, `'goForward'` or `'goToIndex'` and
  `rest` that method's own arguments. The page takes the keyboard first when it is the one on screen
  (`TabActivation.focusPageOf`), since a page does not take it by navigating; then the step runs and its
  result is returned. Navigations asked for by anything else (an agent, the REST API) leave the keyboard alone.
- `waitForLoad(tabId, timeoutMs = 15000)`, `reload(tabId, { ignoreCache })`, `stop(tabId)`,
  `goBack`, `goForward`, `getHistory`, `goToIndex(tabId, index)`,
  `setZoom(tabId, factor)`, `getZoom(tabId)`, `zoomBy(tabId, step)`,
  `findInPage(tabId, text, { forward, findNext, matchCase })`, `stopFindInPage(tabId, action)`,
  `print(tabId)`, `runPageCommand(tabId, command)` ([PageCommands](tab-view/PageCommands.md)),
  `runUnclaimedKey(webContents)` ([PageFirstKeys](tab-view/PageFirstKeys.md)),
  `handleRecentTabKey(windowId, event, input)` ([RecentTabKeys](tab-view/RecentTabKeys.md)), `toggleDevTools(tabId)`, `clearCache()` ([TabSessionCache](tab-view/TabSessionCache.md)).
- `setEditorKeys(webContents, on)`: while on, the browser leaves an editor's key chords to that page
  ([Accelerators](Accelerators.md)). Honoured only for an internal tab (the LLM tab), so a web page cannot
  take Ctrl+W or Ctrl+L from the browser.

Accessors:

- `getEntry(tabId)`, `getWebContents(tabId)`, `getAllTabs({ includeSilent, includeInternal })`
  (strip order; hidden persisted tabs count as silent), `getActiveTabId()`,
  `findTabIdByWebContents(wc)`, `tabForWebContents(wc)` (`{ id, hidden, url }` or null),
  `tabShowingOrigin(origin)` (the same identity for the first tab showing that origin, persisted tabs first; for
  permission checks made by a site's service worker),
  `relayWorkerNotification(session, scope, notification)`
  ([TabNotificationRelay](tab-view/TabNotificationRelay.md)`.relayFromWorker`),
  `addConsoleLog(tabId, level, message, source, line)`, `getConsoleLogs(tabId, { level })`.
- `performAccelerator(entry, action)` and `sendToRenderer(channel, payload)` for
  Luma On Demand, which forwards shortcuts typed in its panel.

Events: `viewAttached(webContents, entry)`, `tabCreated(tab)`, `tabSwitched(id)` (main
window), `windowTabSwitched(windowId, id)` (any window), `tabTransferred(id, fromWindowId, toWindowId)`,
`windowEmptied(windowId)` (a detached window lost its last strip tab),
`tabHidden(id)`, `tabClosed(id)`, `tabMoved(id, index)`, `boundsChanged(bounds)`,
`tabNavigated(id, url)`, `tabTitleUpdated(id, title)`, `notification({ tabId, notificationData, tab })`.

Renderer channels sent: `tab:state`, `tab:switched`, `tab:hidden`, `tab:closed`,
`tab:moved`, `tab:transferred`, `tab-view:accelerator`, `tab-view:found-in-page`
(each to the window the tab is drawn in), `tab-view:download`, `tab-view:downloads-changed` (entries left the
downloads list),
`notification-intercepted` (main window).

## How the pieces fit

- [TabRegistry](tab-view/TabRegistry.md) holds tabs, order and each window's active id;
  [TabHosts](tab-view/TabHosts.md) holds the windows and their bounds;
  [TabStateChannel](tab-view/TabStateChannel.md) serializes and sends to the right chrome;
  [TabTransfer](tab-view/TabTransfer.md) moves tabs between windows.
- [TabViewFactory](tab-view/TabViewFactory.md) builds and parks views and attaches
  per-tab services; [TabLifecycle](tab-view/TabLifecycle.md) creates and tears down.
- Each new tab's webContents is wired by [TabLoadEvents](tab-view/TabLoadEvents.md)
  (navigation state, guarded by [NavigationGenerations](tab-view/NavigationGenerations.md)),
  [TabPageEvents](tab-view/TabPageEvents.md) (crash, shortcuts, favicon, console),
  [TabActivation](tab-view/TabActivation.md) (the keyboard hold for the address bar),
  [TabPermissionHook](tab-view/TabPermissionHook.md), [TabPopupHandler](tab-view/TabPopupHandler.md)
  and [DataFileDownloadHook](tab-view/DataFileDownloadHook.md).
- [HiddenTabState](tab-view/HiddenTabState.md) mutes and deprioritizes hidden
  persisted tabs; [TabErrorPage](tab-view/TabErrorPage.md) owns the branded error page.

## Downloads list (2026-12-23)

- Dependency `downloadCenter` (the app's [DownloadCenter](../downloads/DownloadCenter.md)): the manager attaches its own [DownloadManager](DownloadManager.md) to it as the web source, and `allDownloads` is that list (the manager's own alone without one). The chrome relay (`tab-view:download`, `tab-view:downloads-changed`) and the `tab-view:download-*` IPC use `allDownloads`, so the toolbar's downloads button shows model downloads too. `downloads` stays the browser's own (CSV diversion, Clear browsing data).
- `isInternalSender(webContents)`: whether an IPC sender is one of the app's own pages in a tab (the LLM tab, the Dashboard).

## Private windows

`addWindow(window, { privatePartition })`, `isPrivateWindow(windowId)`. A tab created in a private window always takes its partition. Private tabs cannot move windows, be persisted, be reopened after closing, or enter the session snapshot; a normal tab cannot move into a private window.

## Full screen

`toggleWindowFullscreen(tabId)` (F11 from a page; a page in fullscreen exits instead), `isPageFullscreen(tabId)`, `exitPageFullscreen(tabId)` ([TabFullscreen](tab-view/TabFullscreen.md)).

## Link under the pointer

`windowTabSwitched` and every wired tab feed the [LinkTargetRelay](tab-view/LinkTargetRelay.md), which tells a window's chrome where the hovered link of its active tab leads (`tab-view:link-target`).
