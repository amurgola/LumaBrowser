# ScadWorker

`extensions/models-3d/cad/ScadWorker.js`

The worker thread that builds one OpenSCAD program into a binary STL with the WebAssembly engine.
[ScadCompiler](ScadCompiler.md) starts the file with `workerData.scadJob`; it answers once.

## Methods

- `ScadWorker.listen(port, job)`: builds the job and posts the result; an error is posted as a failed result.
- `ScadWorker.build({ modulePath, wasmPath, fontPaths, source })` -> `{ exitCode, lines, stl }`: `stl` is a
  `Uint8Array`, or null when the exit code is not 0.

## Decisions

- **An in-memory file system.** The engine sees only its own files: the program at `/part.scad`, the result at
  `/part.stl`, and the fonts with their configuration under `/fonts`. The code comes from a model, so an `import()` or
  `include` in it must not be able to read the user's disk; it finds nothing there.
- **`--backend=manifold`:** the older default takes minutes on rounded parts.
- The engine leaves by throwing when the program calls `exit()`. The status that error carries is taken as the exit
  code.
