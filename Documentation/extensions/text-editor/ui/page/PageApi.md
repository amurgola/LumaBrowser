# PageApi

`extensions/text-editor/ui/page/PageApi.js`

The documents page's calls to its extension routes, relative to the extension root one folder above the page: the writer's documents and a document's writing context. The editor itself calls the app through the core [EditorClient](../../../../core/llm-server/ui/js/editor/EditorClient.md).

## Methods

- `constructor(base, fetchImpl)`.
- `documents()`, `createDocument(initial)`, `openDocument(id)`, `saveDocument(id, changes)`, `removeDocument(id)`, `renameDocument(id, title)`, `chooseKind(id, kind)`.
- `documentContext(id)` -> the Context panel's overview; `saveBiography(id, entityId, text)`.
- Throws the app's `error` when a reply is not `success`.
