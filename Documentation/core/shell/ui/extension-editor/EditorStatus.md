# EditorStatus

`core/shell/ui/extension-editor/EditorStatus.js`

The toolbar status, written through the toolbar's ResonantView (`statusText`
and `statusError`, bound in `core/shell/extension-editor.html`):
`show(text)`, `error(text)` (red), `note(text)` (keeps the colour).

- `new EditorStatus(view)`: the toolbar view [ExtensionEditor](ExtensionEditor.md) mounts.
