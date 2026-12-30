# ViewSource

`core/browser/ViewSource.js`

Chromium's `view-source:` addresses.

## Methods

- `ViewSource.addressFor(url)`: the address of that page's source; null unless the page is http(s) or a file.
- `ViewSource.isAddress(url)`, `ViewSource.pageOf(url)` (the page behind a source address).
- `ViewSource.committedUrl(webContents, url)`: the address a commit is shown under. Electron's `did-navigate` names
  the page itself; `getURL()` has the prefix.

## What a source tab is

An ordinary tab. It is restored with the session and reopened like one, its address can be typed, it is not a
history visit (HistoryService records http(s) only), it cannot be bookmarked (the star takes http(s) only) and it
shows no security glyph.
