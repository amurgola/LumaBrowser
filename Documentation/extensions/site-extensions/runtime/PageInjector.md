# PageInjector

`extensions/site-extensions/runtime/PageInjector.js`

Runs the enabled site extensions of a page in the tabs the user browses.

## Methods

- `new PageInjector({ browser, enabledFor, onError, onStatus })`: `enabledFor(url)` answers the enabled
  extensions covering a page; `onError(extension, error)` is told when a page's error for an extension differs
  from the stored one (null: it ran clean); `onStatus(status)` after every sync.
- `start()` / `stop()`: subscribes to `browser.onTabNavigated` and `onTabClosed`; `stop` also forgets every tab.
- `sync(tabId, url)` -> status `{ tabId, url, site, activeIds, stale, touched }`:
  1. Nothing is wanted in a page that is not a site, nor in a tab the user does not browse
     ([UserTabs](UserTabs.md)).
  2. With nothing wanted and a document that holds nothing, the page is not called at all.
  3. Otherwise one call, [PageScripts](PageScripts.md)`.sync`, through `browser.executeJsNow` (the waiting
     `executeJs` on an app without it), limited to `SYNC_TIMEOUT_MS` (5 s).
  4. A second call, `PageScripts.settled`, for the extensions with JavaScript or a stored error, limited to
     `SETTLE_TIMEOUT_MS` (20 s). Nothing waits for it; its errors go to `onError`.
- `syncAll()`: every tab the user browses, after a change to what is stored.
- `settled(tabId)`: resolves when the scripts of the tab's last sync have run and their errors were handed over.
- `statusOf(tabId)`.

## Why calls never wait on each other

A page that navigates away never answers a call that was in flight: the promise stays open for good. So each call
races a timer, and syncs of one tab are not queued. Each sync takes a generation number; one that a later sync
overtook does not store its status and answers the later one's.

## A page that refuses the whole call

`sync` sends every script in one call, so a script the page cannot read would take the others down.
[SiteExtensionSpec](../SiteExtensionSpec.md) refuses such a script at save; if a page refuses the call anyway,
the extensions are put in one at a time, the refused one gets the reason as its error, and the rest run.
