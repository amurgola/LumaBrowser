# TabNaming

`core/browser/tab-view/TabNaming.js`

A tab's own name, given by the user with "Rename tab". It is kept as `entry.customTitle`, beside `entry.title`,
which stays the page's real title.

## Methods

- `new TabNaming({ registry, channel, persisted, emitter })`.
- `rename(tabId, name)` -> `{ success, customTitle }`: regular browsing tabs only. An empty name gives the page's
  title back. Broadcasts the tab, emits `tabRenamed` (which [SessionTabs](SessionTabs.md) saves on) and rewrites the
  persisted list when the tab is persisted.
- `TabNaming.clean(name)`: one trimmed line of at most `MAX_LENGTH` (100) characters; `''` for anything not text.

## Who reads which

The name belongs to the tab, not the site: it survives navigation, pinning, a move to another window, session restore
and persisted-tab restore. Duplicate and "Reopen closed tab" open a tab without it. The strip, the persisted tabs list
and the palette's open tabs show the name. `title` keeps the page's title for Chrome extensions, `browser_get_tabs`,
history, bookmarks and notifications; the serialized tab carries the name as `customTitle`.

## Callers

`TabViewManager.renameTab` (IPC `tab-view:rename`, `tabAPI.rename`).
