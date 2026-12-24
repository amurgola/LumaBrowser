# FileSaver

`core/llm-server/ui/js/code/FileSaver.js`

Saves through the workspace IPC: the active file, or every unsaved file once more than one is unsaved.

## Methods

- `new FileSaver(workspace, onSaved?)`: `onSaved(path)` is heard after each file that was written (an open
  preview reloads on it).
- `saveActive()`, `saveAll()` ("Saved N files." or "N saved, M failed.").
