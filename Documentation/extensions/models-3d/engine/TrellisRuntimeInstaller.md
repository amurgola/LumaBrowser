# TrellisRuntimeInstaller

`extensions/models-3d/engine/TrellisRuntimeInstaller.js`

Core [RuntimeInstaller](../../../core/shared/runtime/RuntimeInstaller.md) bound to the
[trellis.cpp catalog](TrellisRuntimeCatalog.md). A build lands in `<managed base folder>/runtimes/<build id>`, like
every other runtime of the app.

## Methods

- `new TrellisRuntimeInstaller(catalog, seams)`: User-Agent `LumaBrowser-Models3d`, kind `3d-inference`, noun
  `3D inference`. `seams` passes the base's test seams.
- Inherited: `installRuntime` and the rest of the core installer.
