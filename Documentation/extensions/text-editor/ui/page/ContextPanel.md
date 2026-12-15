# ContextPanel

`extensions/text-editor/ui/page/ContextPanel.js`

The Context panel beside the editor: what the writing assistant learned of the open document. It shows how far the background reading has got, the broad strokes of the whole text and every entity with its other names and biography. Edit opens a biography in its own box; saving makes it the writer's, "Let the model write it" hands it back. It writes its part of the page's view ([TextEditorPage](TextEditorPage.md)): `contextOpen`, `contextStatus`, `contextDigest`, `entityRows`, and the edit box's `bioEditing`, `bioName`, `bioWritten` (shows "Let the model write it") and `bioText` (the box, bound both ways).

## Methods

- `ContextPanel.STATE`: the view variables it writes, with their starting values.
- `constructor(view, bioField, { load, saveBiography, onStatus })`: `bioField` is the biography box, focused when an edit opens.
- `edit(row)`, `saveEdit(text)` (`''` hands the biography back to the model), `closeEdit()`: the page's handlers for Edit, Save, Let the model write it and Cancel.
- `isOpen()`, `toggle()`, `show(id)`, `refresh()` (the page polls it every 2.5 s; the status also goes to the Context button while the panel is closed).
- `statusText(overview)`: "Reading, 3 of 12", "Summarising the whole text", "Waiting for a pause in your typing", "Stopped: ...", "Nothing to read yet", "Up to date: N entries from M sections".
