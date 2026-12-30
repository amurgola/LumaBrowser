# FileRowView

`ui/files/FileRowView.js`

One file or folder on the files page as ResonantJs templates (see [BuildingUi](../BuildingUi.md)), and the row an entry
is drawn from: the kind icon, the name, when it changed, its size and its kind ([FileText](FileText.md)). A search
result also says which folder it is in. All text is bound as text, so a file name is never read as HTML.

A list draws rows with `res-use="fileRow" res-use-by="shape"`: `plain` is the usual row (`fileRow`), `editing`
(`fileRow:editing`) has a text box for the name while the entry is renamed. A row calls the view's `select`, `open` and
`rowMenu` handlers, the box `renameKey` and `renameDone` ([FilesView](FilesView.md)). Rows are keyed by path.

## Methods and fields

- `FileRowView.TEMPLATES`: the templates above, to register on a view.
- `FileRowView.row(entry, { selected, editing, where, now })` ->
  `{ key, path, name, draft, folder, shape, rowClass, icon, where, modifiedText, sizeText, kindText }`.
- `FileRowView.rowClass(entry, selected)`: `is-selected`, `is-hidden`, `is-folder`.

## Globals

None. The icons are `<use>` references into the sprite in [files.html](files.md).
