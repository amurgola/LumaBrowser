# FilePreview

`core/files/FilePreview.js`

A look at one file without opening it, for the details pane of the files page.

- A picture of a type in [EditorFileReader](../llm-server/chat/workspace/EditorFileReader.md)`.IMAGE_MIME` comes as a
  data URL, up to that class's `MAX_IMAGE_BYTES` (6 MB); a larger one has no preview.
- Any other file is read as text: its first 16 KB (`TEXT_BYTES`), with `cut` saying whether there is more. An empty
  file and one that reads as binary data have no preview.

## Methods

- `new FilePreview({ fs })`.
- `read(filePath, size)` -> `{ kind: 'image', dataUrl }`, `{ kind: 'text', text, cut }` or `{ kind: 'none' }`.
