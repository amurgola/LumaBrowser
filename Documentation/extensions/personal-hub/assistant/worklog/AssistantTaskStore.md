# AssistantTaskStore

`extensions/personal-hub/assistant/worklog/AssistantTaskStore.js`

Task storage behind one abstraction (workstream G): every task the assistant creates, parks, resurfaces, hands off or completes goes through here, over the Hub board (BoardService) and the assistant's task columns. Hub-native tasks stay in the Hub for now; a sync-back to the source trackers can be added later as another implementation of this contract without touching anything else (the tests drop in a wrapping stand-in that passes the same contract helper and serves the work log unchanged).

## Contract

```text
Contract (frozen):
  get(taskId) -> HubTask | null
  listActive() / listParked() / listWaiting() -> HubTask[]
  create({ title, contextId?, origin, itemIds?, dueAt?, description? }) -> HubTask: a Hub-native task on the board
    (origin a TaskOrigin other than Board), items linked. Emits TaskCreated { task }.
  park(taskId, { resurfaceAt, reason? }) -> HubTask: resurfaceAt is required (P3: nothing parked without a time).
    Emits TaskParked { task }.
  dueToResurface(at) -> HubTask[]: parked tasks whose time came.
  resurface(taskId) -> HubTask: back to Open. Emits TaskResurfaced { task }.
  markWaiting(taskId) -> HubTask: off the active board while delegated (K).
  reopen(taskId) -> HubTask: back to Open from Waiting or Parked (a hand-off answered or taken over).
  complete(taskId) -> HubTask: moved to the board's done column. Emits TaskCompleted { task } once.
  noticeDone(taskId) -> HubTask | null: the board path; a task now in the done column emits TaskCompleted { task }
    once; a task already known as done, or not done, emits nothing.
  attachItem(taskId, itemId) -> HubTask
Additions for the end of a session: listColumns() -> the board's columns in order ({ key, title, isDone });
  moveTo(taskId, columnKey, { status? }) -> { task, moved, needsStatus?, statuses?, column? }: moves the task as a
  drag would (a tracker task may answer needsStatus with the statuses to pick from; nothing moved), and a move into
  the done column counts as completed (TaskCompleted once, as noticeDone); addNote(taskId, text) -> the task message:
  what the user typed at the end of a session, posted as a comment on a tracker task and kept as a Hub note on a
  local one; statusesOf(taskId) -> { current, statuses } and setStatus(taskId, status) -> { task, moved } for a
  tracker task (landing in the done column counts as completed).
Never: deletes a task, parks one without a resurface time, or changes a tracker by itself (a status or a comment
reaches a tracker only as the user's own answer on a card).
```

## Behaviour

- `create` writes a local task into the board's first open column (not the done column, nor one marked "My part is done") through the board's own TaskRepository (so the id is known at once), sets origin and context, links the items (keeping each item's incident), announces `task.changed` (reason `created`) and emits TaskCreated.
- Parked and Waiting live only in `hub_tasks.assistant_state`: column, sort order, source and remote id are untouched, so a task comes back to the same column and place, and a tracker sync (which matches by remote id and never writes that column) neither un-parks nor duplicates it. Nothing is deleted or archived.
- `park` refuses a missing or unreadable time. `resurface` on a task that is not parked returns it and emits nothing. TaskResurfaced carries an extra `parkedUntil` key (the time it was parked until), so the work log tells two parkings apart.
- `complete` clears a parked or waiting state and moves the task to the done column with `BoardService.moveTask`, as a drag would. A local task is done at once. For a task synced from a tracker the board pushes the done column's status as it does for any drag; it lands asynchronously, and when no status is linked to the done column the board does not move it (the user picks one on the board).
- TaskCompleted is emitted once per completion: the first time is stored in `hub_tasks.completed_at`, so a second `complete`, a `noticeDone` for the same task or a replay after a restart emits nothing. `noticeDone` on a task not in the done column clears the mark (and `reopen` clears it too), so finishing it again later emits again. The payload carries an extra `completedAt` key, and its task has state Done.
- `listColumns` reads `BoardService.listColumns` (board order): `{ key, title, isDone, myPartDone }`.
- A column marked "My part is done" (`myPartDone`, set in the Hub settings under Board columns; the user asked for it on 2026-12-11, for a Review column whose tasks are someone else's now) counts as a done column everywhere above: a task there reads `Done`, is left out of `listActive` (so it is never ranked, offered or counted as open), is announced with TaskCompleted once by `noticeDone` or a `moveTo` into it (which also releases a parked or waiting state), and is open again once it leaves the column or the mark is taken off. `complete` still moves a task to the one real done column. The board itself draws such a column like any other.
- `moveTo(taskId, columnKey, { status })` goes through `BoardService.moveTask(taskId, columnKey, { status })` exactly as a drag does. A move into the done column first clears a parked or waiting state (as `complete` does); once the board says the task moved, `noticeDone` runs, so a move into done emits TaskCompleted once and a move elsewhere clears the done mark. A tracker task whose list has no status linked to the column comes back `{ moved: false, needsStatus: true, statuses, column }` with nothing changed; calling again with one of those statuses moves it and links the status. Used by [SessionEndAnswer](../focus/SessionEndAnswer.md) for "Move it".
- `addNote(taskId, text)`: on a task from a tracker (`sourceId` set) it goes through `BoardService.addMessage`, so it is posted there as a comment at once, or kept for the sync to retry when the post fails (a promise of `{ message, synced }`); the user asked for this on 2026-12-11. On a local task it writes `BoardService.addNote`: a task message with direction `note`, shown in the task detail as a session note (see [BoardService](../../board/BoardService.md)).
- `statusesOf(taskId)` reads `BoardService.taskStatuses`: `{ current, statuses: [{ status, type, color, columnKey, columnTitle }] }`, with no statuses for a local task. `setStatus(taskId, status)` goes through `BoardService.setTaskStatus` and then `noticeDone`, so a status that lands the task in the done column emits TaskCompleted once. Used by [SessionEndAnswer](../focus/SessionEndAnswer.md) for the note typed at the end of a session.
- Every read fills a synced task's missing context from its source (`ContextService.forSource('tasks', sourceId)`).
- Every change announces `task.changed` with a reason (`created`, `parked`, `resurfaced`, `waiting`, `reopened`) on the Hub broadcast so the board widget redraws.

## Construction

`new AssistantTaskStore({ board, boardTasks, tasks, items, contexts, announce, bus, now })`: `board` BoardService; `boardTasks` the board's TaskRepository; `tasks` AssistantTaskRepository; `items` InboundItemRepository; `contexts` the Hub's ContextService (optional); `announce(type, payload)` the Hub's emit (optional); `bus`; `now`.

## Wiring (for integration, H)

- Construct with the same TaskRepository and emit the BoardService uses: `new AssistantTaskStore({ board: boardService, boardTasks: taskRepository, tasks: new AssistantTaskRepository(db), items: new InboundItemRepository(db), contexts: contextService, announce: hubEmit, bus, now })`.
- DecisionMade with outcome Park goes to `park(taskId, { resurfaceAt: decision.resurfaceAt })`; DebriefAnswered MakeTask to `create`.
- The board must leave parked and waiting tasks out, since `BoardService` is not G's to edit: `TaskRepository.list` gains an option `includeHeld = true`; with `false` it adds `assistant_state = ''` to its WHERE. `BoardService.listTasks({ ..., includeHeld = false })` passes it through, so the board widget, the `listTasks` Hub API and the `hub_list_tasks` tool leave parked and waiting tasks out by default, and a caller that wants them passes `includeHeld: true`. Every internal caller of `TaskRepository.list` in BoardService (`_slot`, `_reflow`, `_dropColumns`, `linkStatus`, `deleteForSource`, `_knownListName`) keeps the default `true`, so renumbering a column keeps a held task's place and a reflow still files it. `listTasks` should also return `assistantState` and `resurfaceAt` on each task for anyone who shows them. The next-task backlog (F) already reads `listActive()`, which leaves them out.
- Done on the board: when the Hub broadcasts `task.changed` with reason `moved` (a drag, or a tracker sync that moved a task), call `noticeDone(taskId)` for each task it names (and for every task when it broadcasts `board.changed` with reason `columns`, see [HubChangeFlow](../HubChangeFlow.md)). It emits at most once per completion and clears the mark for a task seen open, so calling it for every move is safe. `complete` emits on its own.
- TaskCompleted goes to `Correlator.resolveForTask(task.id)` (J); the work log writes its TaskDone entry from the same event (see [WorkLogService](WorkLogService.md)).

## Methods

- `get`, `listActive`, `listParked`, `listWaiting`, `create`, `park`, `dueToResurface`, `resurface`, `markWaiting`, `reopen`, `complete`, `noticeDone`, `attachItem`, `listColumns`, `moveTo`, `addNote`.
