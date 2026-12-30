# FileKeys

`ui/files/FileKeys.js`

Which key does what while the files list has the keyboard. A key typed in a text box (the search, a new name) is the
box's own, and a chord with Ctrl or Cmd is left to the browser.

| Key | Action |
|---|---|
| Up, Down, Home, End | `previous`, `next`, `first`, `last` |
| Enter | `open` |
| Backspace, Alt+Up | `parent` |
| F2 | `rename` |
| Delete | `trash` |
| Escape | `escape` (closes the menu) |

## Methods

- `FileKeys.action(event)` -> the action's name, or null. [FilesView](FilesView.md) performs it.

## Globals

None.
