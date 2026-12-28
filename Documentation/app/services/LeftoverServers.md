# LeftoverServers

`app/services/LeftoverServers.js`

Settles, at app start, the model servers an earlier session left running because the app was killed before it could
stop them. The chat model's server is reconnected to; every other kind is ended.

## Methods

- `new LeftoverServers(ctx, { ledger = RuntimeLedger.shared, log = console })`; `ledger` and `log` are test seams.
- `openLedger()` points the ledger ([RuntimeLedger](../../core/shared/runtime/server/RuntimeLedger.md)) at `<dataDir>/runtime-ledger` with
  the app version. The folder is `ctx.dataDir`, else the app's `userData`. Returns false, with nothing configured, when
  there is neither: nothing is then recorded or recovered.
- `settle()` returns one promise per supervisor it settles:
  - the chat model through [LLMServerService](../../core/llm-server/LLMServerService.md)`.recoverRuntime()`;
  - each other supervisor that has `enableRecovery`, through `enableRecovery({ key, adopt: false, ledger })` and then
    `recover()`. The keys are `image:<role>` for each image slot, `music`, `whisper`, `grounding`, `router` and `helper`.
  - A missing service or supervisor is skipped. The promises never reject: a failure is logged and resolves `'none'`.
    `'adopted'` and `'ended'` are logged, `'none'` is not.
- Static: `LEDGER_DIR`.

## Why

A killed app never runs its shutdown, so a server it spawned can keep a model in memory with nothing left to stop it.
Reconnecting keeps a loaded chat model loaded, with stop, status and idle unload working again. The other kinds are
ended so they do not hold memory unseen until that kind happens to start again.

[ModelServers](ModelServers.md) opens the ledger before it builds the supervisors and calls `settle()` once they exist,
without awaiting it, so boot does not wait on a process table read.
