# ClickUpCommentAdapter

`extensions/personal-hub/assistant/reply/ClickUpCommentAdapter.js`

Answers a ClickUp item with a comment on the task it came from (channel SameThread), through the ClickUp API ([ClickUpClient](../../board/ClickUpClient.md)) with the token of the board source that imports the task.

- Reaches an item of app `clickup` whose address names a task (`/t/<task>` or `/t/<team>/<task>`) that the board imports from a ClickUp source with a token.
- Posts the comment once (`notify_all: false`). Unlike a message the board posts, a comment that fails is never kept for a later retry.
- Sent once the task's comments, read back, hold that comment id with exactly the text.

## Construction

`constructor({ tasks, sources, secrets, fetchImpl? })`: the board's TaskRepository, TaskSourceRepository and secret store.

## Methods

- `get channel` (SameThread), `canReach({ item })`, `send({ text, item })`
- `static taskIdOf(url)`
