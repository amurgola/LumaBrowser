# EngineSetupActions

`extensions/models-3d/engine/EngineSetupActions.js`

Routes the "3D Models" Setup tab's actions ([EngineSetupTab](../ui/setup/EngineSetupTab.md)).
[Models3dExtension](../Models3dExtension.md) registers `handle` with the Setup-tab host.

## Actions

Each answers with the new status.

- `status`.
- `runtime.install { id }`: starts a [TrellisInstallJob](TrellisInstallJob.md); also used to update.
- `runtime.remove { id }`: stops the engine and deletes the build's folder.
- `weights.download`: starts a [TrellisWeightsJob](TrellisWeightsJob.md), unless the files are complete.
- `weights.cancel`, `weights.remove`.

## Methods

- `new EngineSetupActions({ runtimesRoot, store, engine, catalog, newInstallJob, newWeightsJob })`: the last three are
  test seams.
- `handle(action, payload)`: throws for an unknown action.
- `status()` -> `{ runtimes, activeRuntimeId, weights, jobs: { runtime, weights }, generating }`: the builds for this
  computer (the first is the recommended one), the weights on disk with their folder and notice, and the last job of
  each kind.
- `blocking()`: the sentence that says files are being replaced, while an install or a weights download runs, else
  null. [TrellisEngine](TrellisEngine.md) asks it before every job.
- `shutdown()`: stops a weights download in flight. An engine install cannot be stopped, since core's installer has no
  stop; it finishes by itself, also when the add-on is switched off.

One install and one weights download can run at a time, side by side. While a model is being made nothing is
installed, downloaded or removed, and while an install or a download runs no model is made. An id that is not in the catalog is refused before it becomes part of a path.
