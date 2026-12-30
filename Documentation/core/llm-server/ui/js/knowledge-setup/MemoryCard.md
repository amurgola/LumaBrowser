# MemoryCard

`core/llm-server/ui/js/knowledge-setup/MemoryCard.js`

The "Memory" card of Setup > Knowledge (`#cardChatMemory`): every saved entry
with its date and whether it was added by hand or saved in a chat when the user
asked. Its introduction says that nothing is saved on its own and who may use
memory. A [ResonantView](../resonant/ResonantView.md) on `#chatMemoryBody`; the
head's pill ([CardHead](../setup-ui/CardHead.md), `#chatMemoryPill`) counts the
entries.

- Add: one text box. A refused entry stays in the box with the reason under it.
- Edit turns the row into a text area with Save and Cancel; Delete removes the
  entry at once.
- Clear all (with two or more entries) asks first, in place.
- When there are more entries than a chat is shown outright, a line says how
  many are shown and that the rest are searched.

## Methods

- `new MemoryCard({ api, doc? })`: `api` is `llmDiagAPI.memory`
  ([KnowledgeApi](../../../preload/KnowledgeApi.md)).
- `open()`: mounts the first time, then `refresh()`.
- `refresh()`: reloads the entries, the pill and the shown-outright line.
- `settled()`: resolves once the page shows every write (tests).
- `MemoryCard.MARKUP`, `TEMPLATES` (`knMemory`, `knMemory:edit`, `knNoMemory`),
  `ORIGIN_TEXT`.

The rules (length, duplicates, dates) are
[MemoryService](../../../../memory/MemoryService.md)'s. Styles: the `.kn-*` block of
`css/setup.css`.
