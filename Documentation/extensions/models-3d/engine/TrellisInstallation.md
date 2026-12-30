# TrellisInstallation

`extensions/models-3d/engine/TrellisInstallation.js`

Finds the installed trellis.cpp builds under the managed runtimes folder.

## Methods

- `TrellisInstallation.find(runtimesRoot, catalog)`: the build to launch, `{ id, binaryPath, backend, release }`, CUDA
  before Vulkan, or null.
- `TrellisInstallation.binaryOf(runtimesRoot, id, catalog)`: one build's `trellis-server`, or null. The binary the
  install recorded in `manifest.json` when it is still there, else a search four folders deep, since release archives
  nest it.
- `TrellisInstallation.releaseOf(runtimesRoot, id)`: the release an install came from, or null.
