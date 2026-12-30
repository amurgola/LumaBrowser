# FilesView

`ui/files/FilesView.js`

The files page: the folder in view as a list, the places and drives beside it, the steps of its path above it, and a
pane for the picked entry. It binds the page's own markup ([files.html](files.md)) as a
[ResonantView](../../core/llm-server/ui/js/resonant/ResonantView.md) mounted on the body, and reads and acts through
`window.lumaFiles` ([FilesPageBridge](../../core/browser/tab-preload/FilesPageBridge.md)).

## What the user can do

- **Go to a folder** by a place, a drive, a step of the path, Up, a double click, or the keyboard
  ([FileKeys](FileKeys.md)). Going up picks the folder that was left. Back and Forward walk the folders visited
  ([FilesAddress](FilesAddress.md)).
- **Search.** Typing narrows the folder in view; Enter looks for the words in the folders inside it too, and each result
  says which folder it is in. The status line says "Searching..." meanwhile. Typing, Escape (which also clears the box)
  and going to another folder end a search, whether it is still running or its results are on show.
- **Sort** by a column ([FileSort](FileSort.md)); the same column again turns the order round. Search results come best
  match first until a column is pressed. **Hidden files** have a switch. Both are kept for the next files tab.
- **Look at an entry**: a click picks it and the pane shows its facts and preview ([FileDetails](FileDetails.md)).
- **Open** a file in a tab or in its own program, as main decides ([FileOpener](../../core/files/FileOpener.md)), or as
  the right-click menu asks ([FilesMenu](FilesMenu.md)).
- **Rename** in the row: Enter or leaving the box keeps the name, Escape gives it up. A refused name is said in a notice
  and the box stays open. A search result renamed from the results stays there under its new name (the search runs
  again). **New folder** makes one under a free name, clears the search box and opens the name
  box. **Move to trash** needs no confirmation.

An address that is a file shows its folder with the file picked. One that cannot be opened says why, and shows the
user's home when no folder was in view.

## View variables

`places`, `volumes`, `hasVolumes`, `crumbs`, `canGoUp`, `columns`, `rows` ([FileRowView](FileRowView.md)), `moreText`,
`emptyText`, `statusText`, `searching`, `query` (the search box, two-way), `showHidden`, `hiddenLabel`, `details`,
`detailsShown`, `menuItems`, `menuShown`, `menuStyle`, `notice`, `noticeShown`.

## How it stays current

- `{ type: 'changed', path }` from main reads the folder in view again. While a name is being typed or search results
  are on show the list is left alone, and the folder is read again once the rename or the search is over.
- Folder loads and searches are numbered apart, and an answer that is no longer the newest of its kind is dropped, so a
  change on disk does not drop a running search. A preview is dropped when another entry has been picked meanwhile.
- 400 rows are drawn at once (`PAGE`); "Show more" adds the next ones. A rename draws as many rows as it takes to show
  its box, and is given up when the box is not there.
- A folder main listed only the first entries of ([FolderListing](../../core/files/FolderListing.md)) says so in the
  status line ([FileText](FileText.md)`.folderStatus`).

## Methods

- `new FilesView(document, bridge, address, { now })`, `start()`, `show(location, { select, record })`, `refresh()`,
  `up()`, `open(filePath, how)`, `search()`, `newFolder()`, `render()`, `settled()`.
- Text constants: `TITLE`, `MISSING_BRIDGE`, `SEARCHING`, `TRASHED(name)`, `PATH_COPIED`, `NEW_FOLDER`; `NOTICE_MS`,
  `PAGE`; templates `PLACE`, `CRUMB`, `COLUMN`.
