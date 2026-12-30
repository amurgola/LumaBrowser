# MemoryService

`core/memory/MemoryService.js`

The user's memory: short facts they asked to have remembered. Each entry is one
document (one chunk) of the knowledge store's `memory` scope, whose `meta` holds
`origin` (who saved it) and `conversationId` (the chat it came from, or null).
Built by [ChatTaskServices](../../app/services/ChatTaskServices.md) and published
as `__lumaMemoryService`. A turn reaches it only through a
[MemoryGrant](MemoryGrant.md); the Setup page through
[MemoryIpcHandlers](MemoryIpcHandlers.md).

An entry is `{ id, text, created, origin, conversationId }`.

## Methods

- `new MemoryService({ getStore })`: `getStore()` returns the
  [RagStore](../rag/RagStore.md). It is read lazily, so the database is not
  opened at boot for a memory nobody uses.
- `list()`: every entry, newest first. `count()`.
- `add({ text, origin = 'user', conversationId = null })` returns
  `{ success: true, memory, deduped }` or `{ success: false, error }`. Runs of
  whitespace become one space. An empty text and one over `MAX_CHARS` (1000)
  are refused with the reason. A text that differs from a stored entry only in
  letter case is the same entry (`deduped: true`), and the stored one is kept as it is.
- `update(id, text)`: the entry reworded. It gets a new id and today's date and
  keeps its `origin` and `conversationId`; an unchanged text changes nothing, a
  refused one leaves the entry as it was. A change of letter case alone is kept
  too: `add` would call it the same entry, so the old one is removed first.
- `replace(id, entry)`: adds the new entry, then removes the one it
  supersedes. A refused text leaves the old entry in place. The reply carries
  `replaced`: whether an older entry really went (false when the id names no
  entry, or names the new entry itself).
- `remove(id)`: `{ success: true }`, or `That memory no longer exists.` Only an
  entry of the memory scope can be removed.
- `clear()`: removes every entry and returns how many.
- `search(query, limit = SEARCH_LIMIT)` resolves the entries that match best
  ([KnowledgeRetriever](../rag/KnowledgeRetriever.md)), best first; `[]` for a blank query.
- `MemoryService.SCOPE` (`'memory'`), `MAX_CHARS`, `SEARCH_LIMIT` (8),
  `ORIGIN_USER` (`'user'`), `ORIGIN_ASSISTANT` (`'assistant'`).

## Why

The design followed a review of what people say about memory in LLM apps. The
complaints were things saved without being asked, stale entries, and not being
able to see what is stored. So nothing is saved automatically, every entry is a
plain dated sentence the user can edit or delete, a new fact can take the place
of an older one, and a text that is too long is refused rather than cut.

The entries live in the knowledge store because it already has search,
deduplication and scopes. A scope of their own keeps them out of
`search_knowledge_base`, which searches the `kb` scope or an agent's own.
