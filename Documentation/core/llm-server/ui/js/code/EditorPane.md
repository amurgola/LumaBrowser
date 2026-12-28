# EditorPane

`core/llm-server/ui/js/code/EditorPane.js`

Opening files into tabs (text into Monaco models, images as previews),
switching without losing cursor and scroll, closing with an unsaved-changes
confirm, the diff toggle and inserting at the caret.

## Methods

- `open(path, { background?, line?, column?, length? })`, `activate(path)`, `close(path, force?)`,
  `markDirty(path)`, `toggleDiff()`, `insertAtCaret(text)`. With a `line` the file is revealed there, the caret at
  `column` (1 by default) and `length` characters from it selected (a search result's match). `activate` ends by
  telling the workspace a file was shown (`fileShown`). Closing the last open file shows the start page
  ([CodeWorkspace](CodeWorkspace.md)`.showStart`).
