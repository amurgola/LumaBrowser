# AgentKnowledgeSection

`extensions/agent-manager/ui/AgentKnowledgeSection.js`

The agent form's knowledge base: its markup over the form draft and the document actions. Uploads and removals
are RAG-store operations applied at once (not part of Save), so they are offered only for a saved agent, and
they change only the draft's document list, so unsaved field edits stay.

## Members

- `AgentKnowledgeSection.MARKUP` (inside [AgentForm](AgentForm.md)): "Save the agent first..." for a new agent;
  else one row per document (template `amKbDoc`: name with the file name as tooltip, "N page(s) . N chunk(s)",
  Remove) or "No documents yet...", and "Add documents..." plus "Add folder...". The rows sit in `.am-kb`'s flex
  column through `.am-kb-docs { display: contents }`.
- `new AgentKnowledgeSection({ draft, agent, inv, onDocsChanged })`, `show(docs)`.
- `add()`: `kb.add` (file picker); `addFolder()`: `kb.addFolder` (folder picker, every supported document
  inside, recursively). Per-file failures go to the form's error line as "path: error". `remove(docId)`:
  `kb.remove`. All call `onDocsChanged(docs)`; failures show "Add documents failed: ..." / "Remove failed: ...".
- `AgentKnowledgeSection.docRow(doc)`.
