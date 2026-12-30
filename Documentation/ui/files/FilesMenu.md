# FilesMenu

`ui/files/FilesMenu.js`

What the files page's right-click menu offers. Entries are data for the shared `menuItem` template
([UiTemplates](../../core/llm-server/ui/js/templates/UiTemplates.md)); [FilesView](FilesView.md) acts on the id of the
one picked.

- **A file:** Open, Open in a browser tab, Open with the default program.
- **A folder:** Open, Open terminal here.
- **Both, after that:** Show in the system file manager, Copy path, Rename, Move to trash.
- **The folder in view** (a click on no entry): New folder, Open terminal here, Show in the system file manager, Copy
  path, and showing or hiding hidden files.

## Methods

- `FilesMenu.forEntry(entry)`, `FilesMenu.forFolder({ showHidden })` -> `[{ key, kind, id, label, danger, disabled }]`.

## Globals

None.
