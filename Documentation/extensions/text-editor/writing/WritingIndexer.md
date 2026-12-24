# WritingIndexer

`extensions/text-editor/writing/WritingIndexer.js`

The background reading. After a pause in the writer's typing (4 s) it reads each new or changed section with the document's model, guesses the kind, merges the entities, writes the biographies whose facts changed (the writer's own are kept), and rebuilds the digest when the summaries changed. One document at a time; a save during a run reads again after it.

## Methods

- `schedule(id)`: read after the pause. `restart(id)`: forget and read again (the kind changed). `forget(id)`, `stop()`.
- `status(id)` -> `{ state: idle | waiting | reading | failed, step, done, total, error }`.
- `whenIdle()`, `runNow(id)` (tests).
- When the first readings were made with no kind and the vote says story or CV, they are read again with that kind.

## Measured (2026-12-23, Qwen3.8-27B on Basalt)

`node tmp/text-editor-probe/stack.js http://127.0.0.1:8080`: a three-section story of about 1,400 characters was read in 7.9 s (three section readings of 1.0 to 1.6 s, seven biographies of 0.2 to 1.0 s, one digest). The kind came out as `story`, the entities as Bram, Liss, Oda Verrin, the harbour master (characters), Eastmere and the old forge (places) and the iron hook (object), and the biographies kept the facts later tools need (Bram's missing left hand and green eyes, that Liss cannot swim).
