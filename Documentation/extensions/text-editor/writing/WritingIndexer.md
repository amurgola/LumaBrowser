# WritingIndexer

`extensions/text-editor/writing/WritingIndexer.js`

The background reading. After a pause in the writer's typing (4 s) it reads each new or changed section with the document's model, guesses the kind, merges the entities, writes the biographies whose facts changed (the writer's own are kept), and rebuilds the digest when the summaries changed. One document at a time; a save during a run reads again after it.

## Methods

- `schedule(id)`: read after the pause. `restart(id)`: forget and read again (the kind changed). `forget(id)`, `stop()`.
- `status(id)` -> `{ state: idle | waiting | reading | failed, step, done, total, error }`.
- `whenIdle()`, `runNow(id)` (tests).
- When the first readings were made with no kind and the vote says story or CV, they are read again with that kind.
