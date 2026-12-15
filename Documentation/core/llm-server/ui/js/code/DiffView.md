# DiffView

`core/llm-server/ui/js/code/DiffView.js`

The diff in place of the editor: the pre-write snapshot on the left, the
file's own model on the right (edits there are edits to the file).

## Methods

- `new DiffView({ diffHost, showPane, getEditor })`: `showPane(name)` shows
  the `diff` pane in place of the `editor` one (the surface view draws it at
  once, before the diff editor measures).
- `show(monaco, beforeText, model)`, `hide()`; field `active`.
