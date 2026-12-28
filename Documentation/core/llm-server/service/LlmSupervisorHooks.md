# LlmSupervisorHooks

`core/llm-server/service/LlmSupervisorHooks.js`

Wires the chat model's supervisor to the things that follow its state.

## Methods

- `LlmSupervisorHooks.wire({ runtimeServer, vramCoordinator, releasePeers, vramWatchdog, runningCaps, residentVram = null })`:
  - `vramCoordinator.releaseOnIdle` and `markResidentOnReady` under `'llm'`: free
    the VRAM claim when it stops, stop debiting it once it shows in nvidia-smi;
  - on `idle` or `error`: `releasePeers()` fire-and-forget (errors swallowed);
  - on `ready`: `vramWatchdog.start()`; on `idle`, `error` or `stopping`: `stop()`;
  - on `ready`: `runningCaps.rememberRunning()`;
  - with a `residentVram` ([LlmResidentVram](LlmResidentVram.md)): on `starting`
    `noteLoadStarting()`, on `ready` `noteReady()`, on `idle` or `error` `clear()`.
  Each concern is its own `state-change` listener, so one failing never starves the others.
- Statics: `SERVER_ID`, `WATCHDOG_STOP_STATES`, `RELEASE_PEER_STATES`.

## Why

Borrowed peer GPUs go back when the run ends; the peer's lease TTL is the
backstop if the call is lost. The watchdog polls only while a model is resident,
so it costs nothing otherwise.

## Changes (2026-12-28)

`wire` also calls `runtimeServer.enableRecovery({ key: 'llm', snapshot, restore })` when the server has that method.
`snapshot` is `vramCoordinator.claimOf('llm')` and `restore` is `vramCoordinator.restoreClaim('llm', claim)`. The
running chat server is recorded on disk with its card claim, so an app that starts after this one was killed can
reconnect to it with the model still loaded and its cards shown as taken.
