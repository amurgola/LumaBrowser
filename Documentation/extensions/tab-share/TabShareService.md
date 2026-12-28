# TabShareService

`extensions/tab-share/TabShareService.js`

The tab shares themselves, an EventEmitter. A share binds an unguessable
token to one browsing tab; sharing also persists the tab (keep-alive), so
closing it hides rather than destroys it and the link keeps working. Links
resolve only while the Network Sharing web backend can serve them (the same
rule as `/share` links): turning sharing or the web backend off kills every
tab link at once, and turning them back on revives the same URLs.

## Methods

- `new TabShareService({ db, browser, getHost, log, extensionDir, rtcCapturer, turnRelay })`.
- `start({ router, upgrade })`: loads shares and settings, starts the relay if
  on, listens to the TabViewManager (`tabCreated`, `tabClosed`,
  `tabNavigated`, `tabTitleUpdated`), binds already-live tabs, and mounts
  `/tab` with `host.registerWebMount` (logged when unavailable). Idempotent.
- `destroy()`: ends every streamer, the capturer and relay, unhooks and
  unmounts.
- `availability()` -> `{ available, reason, baseUrl }` from
  `host.getShareLinkStatus()`.
- `getStatus()` -> `{ available, reason, shares, settings, rtc }`.
- `getSettings()`, `updateSettings(patch)` -> `{ success, settings, relay }`
  or `{ success: false, error }`; `turnHost()`, `rtcAvailable()`. Each
  streamer is told whether guests may join the Live page feed from the
  `livePageEnabled` setting, read live, so switching it off ends every copy at
  the next poll; `updateSettings` also has every streamer `broadcastMeta()`, so
  guests already watching see the Live page button appear or go at once.
- `getForTab(tabId)`, `share(tabId, { mode })`, `setMode(shareId, mode)`,
  `stop(shareId)`, `stopAll()`. Public share shape: `{ id, tabId, live, mode,
  url, pageUrl, title, viewers, videoViewers, createdAt }`.
- `resolve(token)`, `resolveStreamer(token)`, `viewerCount(id)`, `videoViewerCount(id)`.
- Emits `changed` `{ reason, shareId, status }`; reasons `shared`, `mode`,
  `stopped`, `bound`, `dormant`, `meta`, `viewers`, `settings`.

## Rules

- Mode must be `view` or `interact`. Only regular browsing tabs (kind `user`,
  not silent) can be shared. Sharing an already shared tab only changes its
  mode (same link).
- `resolve` checks the token shape first, then availability; a dormant share
  resolves (the viewer page waits), but has no streamer.
- An interact guest that asks for the tab at its window's size (the viewer's
  Fit button) gets it through `TabViewManager.setTabViewSize(tabId, size)`
  (the streamer's `setViewSize`; see [TabViewFit](TabViewFit.md)). That guest
  giving it back or leaving, stopping the share or leaving interact mode
  passes null. An app without that method (older than this add-on) keeps the
  host's size.
- `stop` un-persists the tab only if sharing persisted it and it is still in
  the strip: un-persisting a hidden tab would destroy it.
- A closed tab leaves its share dormant. A kept-alive tab created later binds
  the dormant share in its partition with the same URL, or the only one there.
