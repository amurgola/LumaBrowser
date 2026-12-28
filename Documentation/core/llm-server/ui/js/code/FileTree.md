# FileTree

`core/llm-server/ui/js/code/FileTree.js`

The lazy file tree: folders are listed when first expanded; its rows in the
surface view ([CodeEditorLayout](CodeEditorLayout.md) `treeRows`, keyed by
path, so a refresh keeps every row's element) are the expanded part, with the
active file highlighted and the depth as left padding. With no rows the
tree shows "This folder is empty. Use “New file” to start." (`treeMessage`).

## Methods

- `new FileTree({ layout, client, status, onRoot })`.
- `listDir(dir)`, `render(activePath)`, `showMessage(text)` (a line in place of the rows), `toggle(dir, activePath)`,
  `reveal(dir)` (expand every folder down to it), `refreshListed()` (the root
  and every expanded folder), `forget(path)`, `clear()`, `hasEntries()` (whether the top level, as last listed, has anything in it).
