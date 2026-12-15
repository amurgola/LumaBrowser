# EditorModels

`core/text-editor/EditorModels.js`

The models an editor can write with, for the model picker of any editor, served at `/api/editor/models` ([EditorApiRoutes](web/EditorApiRoutes.md)).

## Methods

- `EditorModels.list(router)` -> `{ models: [{ ref, label, isLocal }], defaultRef }`: the chat router's `listModels()` without the resident helper row. Empty before the router is up. `router` defaults to `ExtensionGlobals.chatRouter()`.
