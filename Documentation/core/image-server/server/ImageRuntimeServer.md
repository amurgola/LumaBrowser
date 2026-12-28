# ImageRuntimeServer

`core/image-server/server/ImageRuntimeServer.js`

Supervises one sd-server child and, once it is ready, fronts it with an
[AuthProxy](AuthProxy.md) so ApiSecurity applies. Extends
[BaseRuntimeServer](../../shared/runtime/BaseRuntimeServer.md) (runs
`BaseRuntimeServerContract`). Callers always connect to `port`, never `privatePort`.

## Methods and fields

- `new ImageRuntimeServer({ apiSecurity })`; without `apiSecurity` the proxy is
  skipped and the child binds the public port directly.
- `ImageRuntimeServer.findFreePort(opts)` a free port in the `image` window
  (`ImageRuntimeServer.PORT_RANGE`, 8100-8119); pass `exclude` to keep a
  launch's public and private ports apart.
- `suspend()` the hotswap eviction hook: resolves `{ suspended: true, freed: false }`
  when the slot is `ready`, its plan was launched with `--offload-to-cpu`
  (`plan.offloadToCpu`) and no render holds the idle timer (`idleHeld`, which
  [LocalImageRun](../router/LocalImageRun.md) holds for each render); else
  `{ suspended: false }`, and the hotswap stops it as before. No call to the
  child: an offloaded sd-server keeps its weights in pinned RAM and holds only
  0.5 to 1.3 GB of VRAM between renders, so it is asleep already and nothing will
  come back to wait for. [VideoRuntimeServer](VideoRuntimeServer.md) inherits it.
- Public fields `privatePort`, `apiSecurity`, `authProxy`.
- `getStatus()` adds `privatePort` and `authProxy` (running or not).

## Hooks

- `_initLaunchState(launch)` `privatePort` = `plan.privatePort` when numeric,
  else `plan.port` (single-port mode). Stops a proxy left by a child that crashed.
- `_healthCheck()` any HTTP status on `GET <privatePort>/sdcpp/v1/jobs` (1.5 s):
  sd-server has no `/health`, and probing the private port reflects the child
  regardless of the proxy.
- `_afterHealthy()` starts the proxy (`publicPort: port`) when `apiSecurity` is
  set and the ports differ. A failed bind kills the child, goes to `error` with
  `Auth proxy failed to start: <reason>` and rejects the start.
- `_beforeForceKill()` stops the proxy first, so an in-flight request gets a
  clean 502 instead of outliving the child.
- `_logTag` `[image-server]`, `_processNoun` `sd-server`, `_loadingLabel`
  `image server`; settle window is the base 180 s.

## Changes (2026-12-28)

- When a ready child died on its own, its proxy kept listening and the next launch overwrote the only reference to it.
  `_initLaunchState` now stops it. Until that launch it still answers 502 on the old port.
- A stop lets go of the proxy reference before it waits for the proxy to close, so it never clears one a newer launch
  put there. `VideoRuntimeServer` inherits both.
