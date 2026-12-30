# ContextMenuTemplate

`core/shell/context-menu/ContextMenuTemplate.js`

Builds the Electron menu template for one right click, Chrome style.

## Methods

- `new ContextMenuTemplate({ webContents, params, tab, db })`; `tab` is a
  [MenuTab](MenuTab.md), `params` the Electron context-menu params (optionally
  with `recoveredSrcURL` from [ImageSrcRecovery](ImageSrcRecovery.md)).
- `build()` returns the item array, possibly empty.
- `ContextMenuTemplate.cleanSeparators(items)` drops leading, doubled and
  trailing separators.
- `ContextMenuTemplate.truncate(text, max = 32)` collapses whitespace and cuts
  with `...` for the search label.

## Blocks, in order

- Spelling: a right-click on a misspelled word in an editable field lists up to
  `MAX_SUGGESTIONS` (5) of Chromium's `dictionarySuggestions` (each calls
  `replaceMisspelling`), or a disabled "No spelling suggestions", then "Add to
  dictionary" (`session.addWordToSpellCheckerDictionary`).
- Navigation (Back, Forward, Reload): non-internal tab pages, only when the
  target is not a link, image, input or selection.
- Save page as: under the same condition, on a page that has a source ([ViewSource](../../browser/ViewSource.md):
  http(s) and files).
- Link: Open link in new tab (tab pages), Open link in default browser, Save link as
  (tab pages, `downloadURL` through the normal download flow), Copy link address.
- Image: Open image in new tab (tab pages with a src), Copy image (always, a
  bitmap copy at the hit point), Copy image address (src only), Save image as
  (src or recovered src). A recovered multi-megabyte data: URL is fine to
  download but not to navigate to or paste, so the URL-only items stay hidden.
  Copy link address and Copy image address go through `_copy(text)`: Electron's
  clipboard write is asynchronous since Electron 44, and a write that fails
  (clipboard busy) is swallowed rather than shown.
- Editing: inputs get undo/redo/cut/copy/paste/pasteAndMatchStyle/delete/selectAll
  roles with their edit flags; a selection gets copy (and selectAll); a plain
  area gets selectAll when there is anything to select, on a tab's page only.
  Outside a tab (the browser's own chrome: toolbar, tab strip, Settings,
  overlay popups) a right-click on a button or on empty space builds no menu at
  all, so nothing pops up there; the address bar and other text fields, and
  selected text, keep their editing items.
- Search `<engine>` for "<selection>": tab pages with a selection, opens a
  foreground tab via [SearchEngines](../../browser/SearchEngines.md).
- View page source: right above Inspect element, where Save page as shows.
- Inspect element: non-internal tab pages; focuses devtools if open.

## Extension block

`_addExtensions()` runs after search and before inspect, on browsing pages
only, when the template was given `extensionItems`. It calls it with the
webContents and params, and pushes a separator plus the returned items. Errors are caught and logged as
`[ContextMenu] extension items failed:`.

## Add-on block

`_addAddons()` runs after the Chrome extension block and before inspect, on browsing pages only, when the template
was given `pageItems` (ReadyPhase passes [PageMenuRegistry](PageMenuRegistry.md)`.shared.itemsFor`). It calls it
with `{ tabId, url, params, zoomFactor }` (the tab from the [MenuTab](MenuTab.md), the zoom from the webContents,
1 when it cannot be read) and pushes a separator plus the returned items. Errors are caught and logged as
`[ContextMenu] add-on items failed:`.
