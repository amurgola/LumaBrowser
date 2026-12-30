# KnowledgeSetupPanel

`core/llm-server/ui/js/knowledge-setup/KnowledgeSetupPanel.js`

The Knowledge view of the LLM tab's Setup (`#knowledgeRoot` in `llm-tab.html`):
the [Documents card](KnowledgeDocumentsCard.md) and the [Memory card](MemoryCard.md).
Built by [SetupWiring](../page/SetupWiring.md) and opened by
[SetupNavigator](../setup-ui/nav/SetupNavigator.md).

## Methods

- `new KnowledgeSetupPanel({ getApi, doc? })`: `getApi` returns llmDiagAPI.
- `open()`: called each time the view is shown. Builds both cards the first time
  and reloads them on every visit. Does nothing without `api.knowledge` and
  `api.memory` ([KnowledgeApi](../../../preload/KnowledgeApi.md)).

## Why

The cards reload on every visit because a chat may have saved a memory entry
since the last one.
