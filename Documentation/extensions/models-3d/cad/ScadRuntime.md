# ScadRuntime

`extensions/models-3d/cad/ScadRuntime.js`

The OpenSCAD engine on disk: whether the pinned build ([ScadRuntimeSpec](ScadRuntimeSpec.md)) is installed, and its
install on first use.

## Methods

- `new ScadRuntime({ paths, download, extract, fsOps, spec })`: `paths` is [Models3dPaths](../Models3dPaths.md);
  `download` and `extract` are the app's ResumableDownload and ArchiveExtractor; the last two are test seams.
- `isInstalled()`: the manifest and every file the engine needs are there.
- `layout()`: `{ modulePath, wasmPath, fontPaths }`, where the files are or will be.
- `ensure(onStep)`: resolves the layout, installing first when needed. `onStep(text)` says what a first run is doing.
  Callers that ask at the same time share one install, and only the first one's `onStep` is called.

## The install

Download the engine, check its sha256, unpack, then the same for the fonts, then write `runtime.json`. The archives
are deleted once unpacked.

- `runtime.json` is written last, so its presence means every step before it finished. A failed install does not count
  as installed and the next call tries again.
- The engine is an ES module in a `.js` file. Node reads it as one only with a `package.json` of
  `{"type":"module"}` beside it, so the install writes that file.
