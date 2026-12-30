# TrellisRuntimeCatalog

`extensions/models-3d/engine/TrellisRuntimeCatalog.js`

The trellis.cpp builds the add-on can install. Extends core
[RuntimeCatalog](../../../core/shared/runtime/RuntimeCatalog.md), so the shared GitHub-release installer does the
download work. trellis.cpp (`pwilkin/trellis.cpp`, MIT) runs TRELLIS.2 in C++ on GGML and brings its own HTTP server,
the same shape as sd-server for images.

## Rows

| Id | Platforms | Needs | Size |
|---|---|---|---|
| `trellis-cuda` | Linux x64, Windows x64 | an NVIDIA card (RTX 20 series or newer) with a CUDA 13 driver | about 720 MB, with the CUDA runtime |
| `trellis-vulkan` | Linux x64, Windows x64 | any modern graphics card | about 16 MB |

There is no build for macOS or ARM.

## Methods

- `TrellisRuntimeCatalog.shared`: the instance over `RUNTIMES`; `new TrellisRuntimeCatalog(runtimes)` for tests.
- `availableForHost()`: the ids of `PREFERENCE` (CUDA, then Vulkan) that have an asset for this computer.
- Statics: `REPO`, `KIND` (`3d-inference`), `BIN_NAMES`, `PREFERENCE`, `RUNTIMES`.

The asset names are those of release v0.8.1; a release that renames its archives needs new patterns. `KIND` is the
add-on's own, so the installer's kind gate rejects a core runtime id passed by mistake.
