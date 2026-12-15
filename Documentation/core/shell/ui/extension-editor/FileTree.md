# FileTree

`core/shell/ui/extension-editor/FileTree.js`

The extension editor's file list: a ResonantView on `#fileTree` listing one
`.file-item` row per file (name as text and title, `active` on the open one).

- `render(files, onOpen)`: writes the files; a click calls `onOpen(name)`.
- `markActive(fileName)`: moves the `active` mark.
