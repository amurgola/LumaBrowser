# LlmRuntimeServer

`core/llm-server/server/LlmRuntimeServer.js`

Supervises the chat model's llama-server child. Extends
[BaseRuntimeServer](../../shared/runtime/BaseRuntimeServer.md) (runs
`BaseRuntimeServerContract`) and adds the LLM-specific concerns.

## Methods and fields

- `LlmRuntimeServer.findFreePort(opts)` a free port in the `llm` window
  (`LlmRuntimeServer.PORT_RANGE`, 8080-8099; see [FreePort](../../shared/runtime/FreePort.md)).
- `baseUrl()` `http://<host>:<port>`; the host moves to the distro IP when a
  WSL-hosted runtime only answers there.
- `markDirty()` flags a `ready` or `starting` server untrustworthy (a cancelled
  turn can wedge llama-server's single slot); the next start path restarts it.
- `ensureStopped()` back to `idle` whatever the state: withdraws a start in
  flight (one caught before its spawn then never spawns; see
  [BaseRuntimeServer](../../shared/runtime/BaseRuntimeServer.md), "Changes
  (2026-12-28)"), reaps any child (even one orphaned in `error`), clears
  `authKey` and `dirty`, emits `idle` (which releases the VRAM reservation) and,
  if a child was killed, waits `VRAM_RECLAIM_SETTLE_MS` (600) so the next launch
  reads reclaimed VRAM. Resolves `getStatus()`. When a new start began while
  the child was dying, it resolves without clearing the key or setting `idle`:
  the server is that start's. Only the child it reaped is cleared from `child`.
- `suspend()` the hotswap eviction for a runtime whose launch declares
  `suspend: { paths }` (the Basalt add-on declares `/v1/sleep` then `/v1/unload`
  when a sleep is set up, else `/v1/unload` alone; core names no runtime). On a
  `ready` server it POSTs `{}` to each path in order on the engine's own port
  (`baseUrl()`, the launch key as a bearer, `SUSPEND_TIMEOUT_MS` 8 s) and resolves
  `{ suspended: true, freed: true }` on the first `200` whose status is `asleep`
  or `unloaded` (`RELEASED_WORDS`): the engine has released its VRAM by then, the
  process lives on, and its next request wakes or reloads it. A busy engine
  (`409` with status `busy` or error type `model_busy`, such as the conversation
  title request right after a turn) is asked again every
  `SUSPEND_BUSY_RETRY_MS` (500) until `SUSPEND_BUSY_WAIT_MS` (10 s) has passed.
  Any other answer (`200 not loaded`, `409 no ram`, `409 unsupported`, `404`,
  any other status, no answer) moves to the next path; when none releases it
  resolves `{ suspended: false }` and the
  [HotswapCoordinator](../../shared/runtime/HotswapCoordinator.md) stops the
  server as before. Logs `hotswap release <path>: <code> <status>` per path and
  `hotswap release refused, stopping instead`. Without declared paths, or when not
  ready, resolves `{ suspended: false }` with no request.
- `LlmRuntimeServer.suspendPathsOf(suspend)` the declared paths (`paths`, or an
  older add-on's single `path`) that are plain absolute paths (`/seg/seg`,
  unreserved characters only, no query, no empty or `..` segment); `[]` for
  anything else.
- Public fields: `dirty`, `authKey` (the launch-time key the chat adapter must
  use), `modelPath` (the served file), `suspendPaths` (from the launch, empty
  without any), `caps` (null until serving), and
  `recallProbe` (optional `(modelPath, templateHash) -> facts`, wired by the LLM
  service to [ModelCapsCache](ModelCapsCache.md)).
- `getStatus()` adds `dirty`, `lastErrorInfo`, `caps`, `modelPath`, `host`, `mode`.

## Hooks

- `_initLaunchState(launch)` snapshots a non-empty `launch.authKey`,
  `launch.modelPath` (the planner puts the file on the launch, not the plan) and
  the validated `launch.suspend` paths (next to the base class's `killTree`), and
  builds a [WslHostFailover](../../music-server/server/WslHostFailover.md) from
  `plan.mode`, `plan.distro`, `plan.processPattern`. A host change writes
  `plan.host`.
- `_healthCheck()` `GET /health` answers 200 (1.5 s per request).
- `_afterHealthy()` sets `caps` from [LlmCapsProbe](LlmCapsProbe.md); never fails a start.
- `_beforeForceKill()` kills by port inside the WSL distro (no-op natively).
- `_afterStopped()` clears `authKey`, `dirty`, `caps`, `modelPath`, `suspendPaths`, and fires one
  more detached WSL kill.
- `lastErrorInfo` is `FailureInterpreter.interpret(lastError + last 15 stderr
  lines)` while in `error`, else null: a post-ready crash's `lastError` carries
  no tail.

## Why

`ensureStopped` exists because `stop()` returns early when idle and assumes a
clean child; a child `error` event or a cancelled generation can leave a process
alive, and a fresh start would then stack a second resident model on top.

`suspend` keeps a pooled chat model alive through a hotswap: the image model
gets the card without the chat model's engine being ended, so it comes back
from RAM after a sleep, or from the pack (usually in the page cache) after an
unload, instead of a full process start. The busy wait exists because a chat
turn is followed at once by side requests to the same engine: on 2026-12-15 a
singularity swap met the title request, the sleep answered `409 model_busy`,
and the engine was ended.
A suspended server stays `ready` and keeps its VRAM ledger claim, which is
flagged resident and so never debited (the live nvidia-smi reading shows the
released memory, which is exactly what the incoming pool member may use). It
takes the card back through `LLMServerService.reclaimCard` before any request.

## Changes (2026-12-28, reconnecting)

`_adoptable(launch)` says which chat servers can be reconnected to after the app was killed and started again
(see [BaseRuntimeServer](../../shared/runtime/BaseRuntimeServer.md), "Reconnecting after an app kill"): a native
one can; one inside WSL cannot (it is reached through a `wsl.exe` that died with the app), nor can one started with
`--rpc` (its peer GPU leases lapsed with the app). Those are ended at the next start instead.
`ensureStopped` hands a child that never reported its exit to the base class's lingering set
(`_releaseUnconfirmed`) instead of dropping the reference.
