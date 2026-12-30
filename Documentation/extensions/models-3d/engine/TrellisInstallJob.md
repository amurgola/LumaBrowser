# TrellisInstallJob

`extensions/models-3d/engine/TrellisInstallJob.js`

One background install of a trellis.cpp build, started from the Setup tab. The tab can only ask and poll, so progress
lives on `state`.

## Methods

- `new TrellisInstallJob({ id, runtimesRoot, stopEngine, installer })`: `installer` defaults to a new
  [TrellisRuntimeInstaller](TrellisRuntimeInstaller.md).
- `start()`: returns the job; `finished` resolves when it settles and never rejects. It stops the engine first, since
  its files are about to be replaced.
- `state`: `{ id, phase, received, total, done, error }`. `phase` moves through `starting`, `resolved`, `download`,
  `extract`, `extracted`, `finalize`, then `done` or `error`. An error carries the address of the releases page when
  the installer gives one.

An install cannot be stopped once started.
