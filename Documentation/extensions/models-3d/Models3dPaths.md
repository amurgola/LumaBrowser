# Models3dPaths

`extensions/models-3d/Models3dPaths.js`

Where the add-on keeps things.

## Layout

- `<managed base folder>/runtimes/models-3d/` (`runtimeDir`): `downloads/` for archives while they are fetched, and
  `openscad/<fingerprint>/` with `engine/`, `fonts/` and `runtime.json`.
- `<managed base folder>/runtimes/` (`runtimesRoot`): where the app's runtime installer puts each trellis.cpp build,
  as `trellis-cuda/` and `trellis-vulkan/`.
- `<managed base folder>/models/3d/trellis2/` (`trellisModelsDir`): the TRELLIS.2 weights, beside the app's other
  model folders.
- `<data folder>/models-3d/assets/` (`assetsDir`): the user's saved models, one folder each
  ([ModelAssetStore](assets/ModelAssetStore.md)).

## Methods

- `new Models3dPaths({ baseDir, dataDir })`: `dataDir` defaults to `resolveDataDir()`.
- `Models3dPaths.resolveDataDir({ env, userData })`: `LUMA_DATA_DIR` when set, else Electron's `userData`, else a
  `lumabrowser` folder in the system's temp folder (outside Electron).
- Getters `runtimesRoot`, `trellisModelsDir`, `runtimeDir`, `downloadsDir`, `scadRoot`, `assetsDir`; helpers `scadDir(fingerprint)`,
  `scadEngineDir(fingerprint)`, `scadFontsDir(fingerprint)`, `scadManifestPath(fingerprint)`.

## Why two folders

An engine or its weights can be downloaded again at any time, so they belong with the app's other runtimes and models
in the managed base folder. A saved model is the user's own work and cannot be fetched again, so it sits in the small-data folder with the
database and the chat artifacts, and survives a runtime being removed.

One OpenSCAD folder per fingerprint keeps the files of a newer pinned build apart from an older one.
