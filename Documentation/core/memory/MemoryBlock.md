# MemoryBlock

`core/memory/MemoryBlock.js`

The `<memory>` block a model reads: saved entries as dated lines with their ids
(`- [m12] 2026-12-30: ...`), newest first. Used by [MemoryGrant](MemoryGrant.md),
[MemoryTools](MemoryTools.md) and [MemoryIpcHandlers](MemoryIpcHandlers.md).

## Methods

- `MemoryBlock.render(memories, { budgetChars = BUDGET_CHARS, searchable = true })`
  returns `{ text, shown, hidden }`. `memories` come newest first. Entries are
  listed whole until the next one would go over the budget; the rest are
  counted in a last line, which also names `search_memory` when `searchable`.
  With no entries the block says that nothing is saved yet.
- `MemoryBlock.line(memory)`: one entry's line.
- `MemoryBlock.idOf(memory)`: `m12` for entry 12.
- `MemoryBlock.parseId(value)`: the number in `m12`, `12` or 12, else null.
- `MemoryBlock.BUDGET_CHARS` (6000, about 1,500 tokens), `ID_PREFIX` (`m`).

## Why

Half an entry can mean something else than the whole one, so an entry is either
listed in full or left out and counted. The count tells the model that there is
more to search.
