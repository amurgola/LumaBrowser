# ChromeWindows

`core/chrome-extensions/bridge/ChromeWindows.js` (main process)

`chrome.windows.create`, `update` and `remove`, and `chrome.tabs.create` and
`remove`, for extensions. Electron implements none of them, and the shim's
stubs answered with a made-up window while nothing opened. Bitwarden shows its
passkey prompt, its unlock prompt and its "pop out" view with
`chrome.windows.create`, so a site asking for a passkey waited forever on a
prompt that never appeared, and its links to the web vault (opened with
`chrome.tabs.create`) did nothing.

One instance, owned by [ShimBridge](ShimBridge.md) as `windows`.

## Methods

- `new ChromeWindows({ broadcast, tabs })`: `broadcast` as in
  [ChromeTabs](ChromeTabs.md); `tabs` is that ChromeTabs, which describes and
  closes browser tabs.
- `usePages(pages)`: the
  [ChromeExtensionPageWindows](../ChromeExtensionPageWindows.md) that opens
  pop-out windows (`openPopout`) and browser tabs (`openInTab`). Until it is
  set every call answers `null`.
- `create(session, extId, createData)`: opens the first address of
  `createData.url`. One of the extension's own pages (a relative address
  counts, as in Chrome) opens as a pop-out window with the `width` and
  `height` asked for; a web address opens in a browser tab. Answers the
  `Window` with its tab in `tabs`, or `null` when nothing opened. `left`,
  `top` and `type` are not applied: Wayland places windows itself.
- `update(extId, windowId, updateInfo)`: for the extension's own pop-outs,
  sets `width` and `height` when both are given and focuses it for
  `focused: true`. `null` for any other window.
- `remove(extId, windowId)`: closes the extension's own pop-out. Browser
  windows and other extensions' pop-outs are left alone.
- `createTab(session, extId, createProperties)`: a web address opens in a
  browser tab and answers its `Tab`; one of the extension's own pages opens as
  a pop-out, because a browser tab does not carry the bridge preload.
- `removeTabs(extId, tabIds)`: one id or a list. A pop-out closes with its one
  tab; any other id goes to `ChromeTabs.close`.
- `tabsMatching(extId, queryInfo)`: the extension's pop-outs that a
  `chrome.tabs.query` names, joined to the browser tabs by ShimBridge.

## Pop-outs

A pop-out's window id is `POPOUT_ID_BASE` (100000) plus the `BrowserWindow`
id, clear of the browser windows' ids (`ChromeTabs.windowIdOf`). Its one tab
has the webContents id as its id, `active: true` and the pop-out's window id.
Until the page's load commits the tab's `url` is the address it was opened
with.

Only the extension that opened a pop-out can find, resize, focus or close it,
and only that extension is sent `windows.onRemoved(windowId)` when it closes.

## Pop-outs in a tab query

A pop-out answers a query that names it: by `url` (one
[MatchPattern](MatchPattern.md) or a list) or by its own `windowId`. A query
that names neither, such as `{ active: true, currentWindow: true }`, is about
the browser's tabs, and a pop-out in the answer would make the extension treat
its own prompt as the page to fill. Bitwarden finds a prompt it opened with
`tabs.query({ url: 'chrome-extension://<id>/popup/index.html*' })`, reads the
`singleActionPopout` key from the address and closes it with
`windows.remove(tab.windowId)`.
