# DocumentList

`extensions/text-editor/ui/page/DocumentList.js`

The writer's documents down the side of the editor page: newest first, the open one marked, New at the top, a delete button on each row that asks first. It writes `documentRows` into the page's view ([TextEditorPage](TextEditorPage.md)); the page's `openDocument`, `removeDocument` and `newDocument` handlers route the presses.

## Methods

- `DocumentList.STATE`: the view variable it writes.
- `constructor(view, { remove, confirm, now })`; `show(documents, openId)`, `remove(row)` (asks, then calls `options.remove(id)`).
- `show(documents, openId)`. Each row says roughly how many words (from the length), the kind and how long ago it changed.
