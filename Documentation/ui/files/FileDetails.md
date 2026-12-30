# FileDetails

`ui/files/FileDetails.js`

What the files page's side pane says about the picked entry: its name, its facts (kind, size, when it changed, the
folder it is in; a fact that is not known is left out), a picture or the first lines of a text file when main has a
preview ([FilePreview](../../core/files/FilePreview.md)), and the Open and Copy path buttons. Text that was cut ends in
"...". [FilesView](FilesView.md) draws it once without a preview and again when the preview is there.

## Methods

- `FileDetails.of(entry, preview, { where, now })` ->
  `{ shown, name, icon, facts, imageUrl, hasImage, text, hasText, actions }`.
- `FileDetails.none()`: the pane with nothing picked, a new object each time because the view takes over what it is
  given.

## Globals

None.
