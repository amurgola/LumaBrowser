# TrellisServer

`extensions/models-3d/engine/TrellisServer.js`

Supervises one trellis-server child. Extends core
[BaseRuntimeServer](../../../core/shared/runtime/BaseRuntimeServer.md), which owns spawn, health wait and stop.

## Hooks

- `_logTag()` `[models-3d]`, `_processNoun()` `trellis-server`, `_loadingLabel()` `3D engine`.
- `_healthCheck()`: true when `GET /health` answers 2xx within 1.5 s.

Launches come from [TrellisLaunch](TrellisLaunch.md). No idle time is set: [TrellisEngine](TrellisEngine.md) stops the
server after every job.

## Not verified

trellis-server has never been started by this class.
