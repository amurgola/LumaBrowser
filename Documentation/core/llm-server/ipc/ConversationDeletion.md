# ConversationDeletion

`core/llm-server/ipc/ConversationDeletion.js`

Deletes conversations, one or a batch, and everything that hangs off them. The
single delete and the sidebar's "Delete group" share this one path.

## Methods

- `new ConversationDeletion({ llmServerService, deps, schedTasks, triggers, workspaceFiles, modeRegistry?, spill?, trace?, now?, yieldTurn? })`
  (defaults `ChatModeRegistry.shared`, `ToolResultSpill`, `LlmTrace`, `performance.now`
  and a `setImmediate` yield; the last two are test seams).
- `delete(id)` resolves `{ success }`: `deleteMany([id])` deleted it.
- `deleteMany(ids)` resolves `{ deleted, failed }` (ids; duplicates and blanks are
  dropped, an id with no row is in neither list, `failed` holds the ids of a slice
  whose row transaction threw). The dashboard layout is read once per batch. The
  ids are handled in slices; each slice runs, in order and each best effort:
  1. reads each conversation's meta and workspace root (they resolve only while the
     meta row exists);
  2. deletes the scheduled tasks and triggers the slice set up (`deleteOwnedBy(ids)`,
     one change event each per slice);
  3. purges the slice's artifact chains in one pass (`ConversationArtifactPurge`):
     dashboard-pinned chains are reparented, the rest deleted with their data and
     scheduled tasks;
  4. tells each conversation's chat mode (`notifyConversationDeleted(meta)`);
  5. deletes the rows in one transaction (`chatStore.deleteConversations(ids)`, one
     change notification).

  After the last slice the files go through async fs and are not awaited: spilled
  tool results (app-owned and workspace-rooted), LLM traces and the rendered
  documents of the deleted artifact versions (`artifactStore.removeFiles`).

## Slicing

`SLICE_BUDGET_MS` (15), `FIRST_SLICE_SIZE` (4), `MAX_SLICE_SIZE` (100). After each
slice the next size is scaled so its synchronous work lands near the budget
(`_nextSliceSize`), and the main process yields a macrotask between slices so IPC,
timers and other windows keep running. A slice is never smaller than one
conversation, so one conversation with very many large images is still one block
(about 0.7 ms per MB of stored media: SQLite walks each blob's overflow pages to
free them).

## Why

200 deletes used to be 200 IPC calls, each running every cascade on the main
process back to back. The artifact cascade dominated: `COALESCE(root_id, id) = ?`
scanned the whole artifact table, reading every stored image blob, once per chain
(60.5 s of a 61.3 s, 200-conversation delete on an 800 MB seeded history, single
deletes up to 1.7 s). Batched and indexed, the same delete takes about 0.8 s with
no block over 50 ms. Measurements and the bench: tmp/a-delete/bench.js (not
committed).

The work stays on the main process rather than a worker: the cascades run through
main-process stores with listeners (ChatStore change notifications, artifact data
events, trigger watches, mode hooks), and a worker connection would contend for
the one SQLite write lock, which blocks the main process's own writes just the same.
