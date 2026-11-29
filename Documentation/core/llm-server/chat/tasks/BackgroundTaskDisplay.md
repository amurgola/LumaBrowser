# BackgroundTaskDisplay

`core/llm-server/chat/tasks/BackgroundTaskDisplay.js`

Shows what a background task made the moment it ends, without waiting for the other
tasks of its reply. When the chat model queues five pictures, each one appears under
the reply that asked for it as its render finishes; the model is still woken only once,
when all five have ended ([BackgroundTaskWake](BackgroundTaskWake.md)).

## Methods

- `new BackgroundTaskDisplay({ tasks, getStore, announce })`: `tasks` is
  [BackgroundTasks](BackgroundTasks.md); `getStore()` the chat store
  ([ChatStore](../../ChatStore.md)) or null; `announce(payload)` tells every chat page
  ([LlmServerBroadcast](../../ipc/LlmServerBroadcast.md)`.backgroundTaskShown`, a
  `shown` event on the `convJobs` channel). Wired by
  [LlmServerIpcHandlers](../../LlmServerIpcHandlers.md).
- `watch()` -> unsubscribe: `show(task)` on every `onTaskEnded`. A failure is logged,
  never thrown into the registry.
- `show(task)` -> whether it was shown. In order:
  1. only a task that finished (`done`), is not `quiet`, made artifacts and has not shown
     them yet;
  2. the reply that started it: the stored message `task.batchId`, an assistant message
     of the task's conversation, still the active variant;
  3. its artifacts are appended to that message's `toolCalls.artifacts` (after what it
     already holds, each id once; the other `toolCalls` keys are kept);
  4. `tasks.markShown(task.id)`, so the results message and the status tool do not show
     them again;
  5. `announce({ conversationId, messageId, taskId, artifacts: [{ id, title, type }] })`.

## What stays as it was

- A failed or stopped task: what it made (if anything) still rides on the results
  message, as before.
- A `quiet` task (Game mode's asset renders): its mode reports it.
- A task whose reply is gone, was regenerated away, or has no stored message (no
  `batchId`): its artifacts ride on the results message.

## Why on the reply, and stored

The picture belongs to the request it answers, so it is drawn where the user asked for
it, in the reply's own picture box (one picture wide, several as a grid that grows).
Storing it on that row at once makes it durable: a reload, another conversation and
back, or the app closing before the rest of the batch ends all keep it, and every reader
of `toolCalls.artifacts` sees it with no change (the page's
[ArtifactChips](../../ui/js/chat/turns/ArtifactChips.md), the next turn's
[ArtifactCatalog](../bridge/prompt/ArtifactCatalog.md) so "edit the fox" can name it
while the heron still renders, the conversation export, Network Sharing's shared view).
The model's history is role and text only, so the prompt prefix the server cached is
untouched.

A background task that ends while its reply is still being written (a slow extension
call) writes to the row before the reply saves its tool trace;
[TurnStream](../router/TurnStream.md) keeps those artifacts when it does.

## Why ids only in the announcement

The broadcast reaches every webContents, pages of other sites included, so it carries
the ids, titles and types a chat page needs to draw the thumbnails (the bytes are then
fetched by id), never the task's result text or the image data. The page that has the
conversation open adds them to its message
([BackgroundTaskArtifacts](../../ui/js/chat/jobs/BackgroundTaskArtifacts.md)), and so does
the AI Chat side panel, as artifact cards
([LitePanel](../../../../extensions/ai-chat/ui/lite-panel/LitePanel.md)); any other page
ignores it and reads the stored row when the conversation opens.
