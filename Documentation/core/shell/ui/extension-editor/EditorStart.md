# EditorStart

`core/shell/ui/extension-editor/EditorStart.js`

The extension editor's start page: in the code area's place when the folder has no file to start from. A
ResonantView over its markup in the page (`#editorStart`: a title, a line of text and the New file button,
`#newFileBtn`).

- `new EditorStart(host, onNewFile)`.
- `show(hasFiles)`: shows it with the words of [StartText](../../../llm-server/ui/js/code/start/StartText.md)
  (an empty folder reads differently).
- `hide()`; `shown`.

While it shows, the stylesheet hides the code area beside it (`.editor-start:not([hidden]) ~ .editor-container`).
