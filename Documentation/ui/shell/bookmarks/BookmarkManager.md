# BookmarkManager

`ui/shell/bookmarks/BookmarkManager.js`

The bookmark manager modal: tree with rename, delete, move-to-folder and open-on-startup per bookmark, plus New folder.

## How it is drawn

A [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on `#bookmarkManagerModal`, its bindings
in `index.html`: `open` draws the modal's `hidden`, and `#bookmarkManagerList` is the `nodes` list (`res-container`),
which draws each node with the template its `type` names. `managerRow` is a bookmark (favicon, title and URL that open it,
a move picker bound to the row's `parentId` with `res-options="folderChoices"` from
[BookmarkTree](BookmarkTree.md) `folderChoices()`, the Startup checkbox bound to `openOnStartup`, Rename and Delete).
`managerRow:folder` is a folder head with Rename and Delete over a nested list of its children drawn by the same
templates; an empty folder holds one `managerRow:empty` row, "(empty)". The empty tree shows "No bookmarks yet.".
Rename and Delete go through [BookmarkNodeActions](BookmarkNodeActions.md) with the tree's node. `isOpen()` reads
the view's `open`. A favicon that
fails to load goes through the `iconFailed` handler from [FaviconTemplates](../favicons/FaviconTemplates.md).

## Methods

- `install()`, `isOpen()`, `open()`, `close()`, `render()`.

## Globals

Reads `window.bookmarksAPI`.
