# BookmarkManager

`ui/shell/bookmarks/BookmarkManager.js`

The bookmark manager modal: tree with rename, delete, move-to-folder and open-on-startup per bookmark, plus New folder, Import bookmarks and Export bookmarks.

## How it is drawn

A [ResonantView](../../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on `#bookmarkManagerModal`, its bindings
in `index.html`: `open` draws the modal's `hidden`, and `#bookmarkManagerList` is the `nodes` list (`res-container`),
which draws each node with the template its `type` names. `managerRow` is a bookmark (favicon, title and URL that open it,
a move picker bound to the row's `parentId` with the row's `folderChoices` from
[BookmarkTree](BookmarkTree.md) `folderChoices()`, the Startup checkbox bound to `openOnStartup`, Rename and Delete).
`managerRow:folder` is a folder head with Rename and Delete over a nested list of its children drawn by the same
templates; an empty folder holds one `managerRow:empty` row, "(empty)". The empty tree shows "No bookmarks yet.".
Rename and Delete go through [BookmarkNodeActions](BookmarkNodeActions.md) with the tree's node. `isOpen()` reads
the view's `open`. A favicon that
fails to load goes through the `iconFailed` handler from [FaviconTemplates](../favicons/FaviconTemplates.md).

With more than `ALL_CHOICES_UP_TO` (20) places a row's move picker holds only its own folder until it is pressed or
focused (`offerFolders`). Every folder in every row made opening the manager on 10,000 bookmarks in 100 folders take
18 s; 20,000 in 200 folders now take about 3 s.

## Import and export

The header's Import bookmarks and Export bookmarks run [BookmarkFileActions](BookmarkFileActions.md) and are off
(`fileBusy`) while a file dialog is open. The outcome is a dismissible notice between the header and the list
(`notices`, the shared `notice` template), cleared the next time the manager opens. `importFile()` and `exportFile()`
open the manager first, which is how the palette's commands run them.

## Methods

- `install()`, `isOpen()`, `open()`, `close()`, `render()`, `importFile()`, `exportFile()`.

## Globals

Reads `window.bookmarksAPI`.
