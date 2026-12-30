# SavedPageFile

`core/browser/tab-view/SavedPageFile.js`

The name and format of a saved page.

## Methods

- `SavedPageFile.suggestedName(title, url)`: the title without characters a file system refuses, at most 200 bytes,
  else the host, else `page`; ends in `.html`.
- `SavedPageFile.resolve(chosenPath)` -> `{ path, format }`: `.html` is `HTMLComplete`, `.htm` is `HTMLOnly`, `.mhtml`
  is `MHTML`; anything else gets `.html`.
- `SavedPageFile.filters`: the types for the save dialog.

## Why

Electron's save dialog returns only the path, not the chosen type, so each type has its own extension. In a dialog
that does not rewrite the name when the type changes, the extension typed decides.
