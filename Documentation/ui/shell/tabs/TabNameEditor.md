# TabNameEditor

`ui/shell/tabs/TabNameEditor.js`

"Rename tab": the title in the tab's row turns into a text box with the current name selected. Owned by
[TabStripView](TabStripView.md) (`strip.nameEditor`), opened from [TabContextMenu](TabContextMenu.md).

## Behaviour

- Enter keeps the name and hands the keyboard to the page. Leaving the box (a click elsewhere) keeps it too.
- Escape leaves the name as it was. An empty name gives the page's title back.
- A name left unchanged is not a rename, so the tab goes on following the page's title.
- While the box is open the row has no hover text, cannot be dragged and is at least 220 px wide (class `renaming`).
  Clicks inside the box do not reach the strip, and a right-click there opens nothing.

## Methods

- `new TabNameEditor({ store, strip })`, `begin(tabId)`, `handlers()` (for the strip's view).
- `TabNameEditor.nameOf(entry)`: the user's name, else the page's title.
- `TEMPLATES`, `SLOT`: the box and its place in the row, a nested list of at most one entry (`nameBox`).

## Globals

Calls `window.tabAPI.rename(tabId, name)`.
