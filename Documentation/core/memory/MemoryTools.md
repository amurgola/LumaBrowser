# MemoryTools

`core/memory/MemoryTools.js`

The session tools of a turn that has memory on. They are not in the tool
catalog: [MemoryGrant](MemoryGrant.md) hands them to the run as `extraTools`.

## Methods

- `new MemoryTools(memoryService)` over a [MemoryService](MemoryService.md).
- `definitions()`: the three tools as `{ name, description, inputSchema, handler(params, ctx) }`.
- `MemoryTools.NAMES`, `REMEMBER`, `SEARCH`, `FORGET`.

## Tools

- `remember { text, replaces? }` saves one entry with origin `assistant` and
  the conversation of `ctx.conversationId`. `replaces` is the id (`m12`) of the
  entry the new one supersedes. Answers `{ success, id, message }`, or the
  service's refusal (empty, too long). The message says what happened:
  saved (and in place of which entry, only when one really went), already in
  memory with the superseded entry removed, or already in memory with nothing
  changed.
- `search_memory { query }` answers `{ success: true, found, message }`, the
  message holding the matching entries as [MemoryBlock](MemoryBlock.md) lines.
  `q` is accepted for `query`.
- `forget_memory { id }` removes one entry; an id that is not one is refused
  with an example of the form.
