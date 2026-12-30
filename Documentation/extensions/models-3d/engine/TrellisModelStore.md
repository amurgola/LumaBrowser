# TrellisModelStore

`extensions/models-3d/engine/TrellisModelStore.js`

The TRELLIS.2 weight files on disk ([TrellisModels](TrellisModels.md)), in `<managed base folder>/models/3d/trellis2`.

## Methods

- `new TrellisModelStore({ modelsDir, files, fsOps })`: the last two are test seams.
- `dir`, `pathOf(file)`.
- `missing()`: the entries not fully on disk, in download order. A file counts only at its full size.
- `isComplete()`.
- `summary()` -> `{ complete, started, presentBytes, totalBytes }`. Only whole files count towards `presentBytes`;
  `started` is true when anything of the set is on disk, if only the part of a first file a stopped download left.
- `removeAll()`: deletes the weight files and what a stopped download left beside them (`<file>.*`), and returns how
  many went. Other files in the folder stay.
