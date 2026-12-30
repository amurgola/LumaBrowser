# KnowledgeApi

`core/llm-server/preload/KnowledgeApi.js`

llmDiagAPI sections `knowledge` and `memory`, both behind Setup > Knowledge
([KnowledgeSetupPanel](../ui/js/knowledge-setup/KnowledgeSetupPanel.md)).

- `knowledge`, over `core.rag.*` ([RagIpcHandlers](../../rag/RagIpcHandlers.md),
  scope `kb`): `list()`, `addFiles()` (file picker), `addFolder()` (folder
  picker), `addDropped(files)`, `addText({ title?, text })`, `remove(id)`.
- `memory`, over `core.memory.*`
  ([MemoryIpcHandlers](../../memory/MemoryIpcHandlers.md)): `list()`,
  `add(text)`, `update(id, text)`, `remove(id)`, `clear()`.

`addDropped` turns the page's File objects into paths with
`webUtils.getPathForFile` and sends them to `core.rag.ingest`; items that are
not real files are skipped, and with none left it answers
`{ success: true, results: [] }`.

## Why

The file to path step happens here because `webUtils` exists only in the
preload, and so the page never supplies a path itself. The presence of `memory`
also tells the chat that this host can switch memory on
([MemorySwitch](../ui/js/chat/composer/MemorySwitch.md)); the web client has no
such section.
