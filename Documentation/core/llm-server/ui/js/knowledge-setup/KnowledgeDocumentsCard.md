# KnowledgeDocumentsCard

`core/llm-server/ui/js/knowledge-setup/KnowledgeDocumentsCard.js`

The "Documents" card of Setup > Knowledge (`#cardKnowledge`): the user's general
knowledge base (scope `kb`), which their chats search with
`search_knowledge_base`. A [ResonantView](../resonant/ResonantView.md) on
`#knowledgeBody`; the head's pill ([CardHead](../setup-ui/CardHead.md),
`#knowledgePill`) reads "N documents" or "Empty". Agents keep their own documents
in their form ([AgentKnowledgeSection](../../../../../extensions/agent-manager/ui/AgentKnowledgeSection.md)).

Documents are added by dropping files on the card, by Add documents, Add folder,
or Paste text (a form with an optional title). While an add runs the buttons are
disabled and "Reading documents" shows. Every add then shows one line per
document: added with its passage count, already in your documents, or not added
with the reason. A cancelled picker leaves the earlier lines. The list below
gives each document's name, pages, passages, the date it was added and Remove.

## Methods

- `new KnowledgeDocumentsCard({ api, doc? })`: `api` is `llmDiagAPI.knowledge`
  ([KnowledgeApi](../../../preload/KnowledgeApi.md)).
- `open()`: mounts the first time, then `refresh()`.
- `refresh()`: reloads the list and the pill.
- `settled()`: resolves once the page shows every write (tests).
- `KnowledgeDocumentsCard.MARKUP`, `TEMPLATES` (`knResult`, `knDocument`,
  `knNoDocuments`).

## Why

A scanned PDF without text, or a file type that is not supported, would
otherwise look added when it was not, so failures get a line like everything
else. Pasted text that could not be added stays in the form.

Styles: the `.kn-*` block of `css/setup.css`.
