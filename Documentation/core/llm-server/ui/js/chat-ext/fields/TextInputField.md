# TextInputField

`core/llm-server/ui/js/chat-ext/fields/TextInputField.js`

`type: 'text'`, a single-line text field. `browse: 'directory'` adds a
Browse button beside it that fills the input from the OS folder picker; typing
the path still works. (`number` fields are drawn by the `field:number`
template directly and store a number, or `null` when emptied.)

## Methods

- `field({ field })`: `browse: 'directory'` draws the `folder` template.
- `fieldBrowse(row, spec)`: fills the box and the model from `api.pickDirectory` (or `window.llmDiagAPI.pickDirectory`).
