# ScadCompiler

`extensions/models-3d/cad/ScadCompiler.js`

Builds OpenSCAD code into a binary STL on a worker thread, with a time limit.

## Methods

- `new ScadCompiler({ runtime, spawn, timeoutMs })`: `runtime` is a [ScadRuntime](ScadRuntime.md); `spawn(job)` returns
  a `worker_threads` Worker or a stand-in with `on` and `terminate`.
- `compile(source, { onStep })` -> `{ exitCode, lines, stl, timedOut }`: `lines` is what the engine printed, `stl` a
  Buffer or null. A build that fails is an answer (`stl: null`, the reason in `lines` as `ERROR: ...`), not a thrown
  error. A failed engine install does reject.

## Decisions

- **A thread:** the engine computes without a pause from start to finish, which would freeze the app if it ran on the
  main thread.
- **A time limit** (`TIMEOUT_MS`, 120 s): a model can write a loop that never ends or a shape that takes hours, and a
  computation like that can only be ended from outside. The thread is terminated and the answer says to lower `$fn` or
  simplify the shape. The clock starts after the engine is installed, so a slow first download does not count.
- **A thread per build**, terminated after its answer: no state or memory carries over to the next part.
- **A size limit** (`SOURCE_LIMIT`, 200 KB), checked before anything is installed or started.
