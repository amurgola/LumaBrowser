# MemoryIpcHandlers

`core/memory/MemoryIpcHandlers.js`

IPC controller for the Memory card of Setup > Knowledge
([MemoryCard](../llm-server/ui/js/knowledge-setup/MemoryCard.md)). Chat turns use
[MemoryService](MemoryService.md) directly, not these channels. Each handler is
wrapped by `IpcEnvelope.enveloped`, so a throw replies `{ success: false, error }`.

## Methods

- `new MemoryIpcHandlers(memoryService)`.
- `register()` registers:
  - `core.memory.list` -> `{ memories, inView, maxChars }`; `inView` is how many
    entries a chat with memory on is shown outright
    ([MemoryBlock](MemoryBlock.md)`.render`)
  - `core.memory.add({ text })` -> `add` with origin `user`
  - `core.memory.update({ id, text })` -> `update`
  - `core.memory.remove({ id })` -> `remove`
  - `core.memory.clear` -> `{ removed }`
