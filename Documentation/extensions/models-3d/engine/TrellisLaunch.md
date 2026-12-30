# TrellisLaunch

`extensions/models-3d/engine/TrellisLaunch.js`

Builds the trellis-server launch that [TrellisServer](TrellisServer.md) starts.

## Methods

- `TrellisLaunch.resolve({ runtimesRoot, store, cudaDevice, findFreePort, findRuntime })` ->
  `{ binaryPath, args, plan, healthTimeoutMs, cudaDevice }`. The last two inputs are test seams.

Without an installed build or complete weights it throws `NO_ENGINE` or `NO_WEIGHTS`, both naming Setup, 3D Models,
with `installable: true` and a `code`.

## The command line

`--models <folder> --host 127.0.0.1 --port <port>`, and `--require-gpu` for a CUDA build.

- The server listens on this computer only, on a free port from 8240 to 8259. That range is not in core's port table,
  which registers core's own supervisors; it sits just above the Chatterbox add-on's.
- A CUDA build is pinned to one card, which it then sees as device 0. `--require-gpu` keeps it from falling back to
  the processor, which would take hours and most of the memory. A Vulkan build is not pinned.
- The health wait is 60 s: the weights load on the first job, so the server should answer quickly.

## Not verified

The flags and the late loading are taken from the project's README and a reading of its source. trellis-server has
never been started with them.
