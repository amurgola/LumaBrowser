# BaseRuntimeServer

`core/shared/runtime/BaseRuntimeServer.js`

Base class (an `EventEmitter`) for the supervisors of one native inference
child: llama-server (LLM, router, grounding), sd-server (image, video),
whisper-server, sgl-omni (music) and the Chatterbox add-on's audio.cpp server.

## Contract

Required hooks (the base throws `<Class> must implement <hook>()`):

- `_logTag()` log prefix, e.g. `'[llm-server]'`
- `_processNoun()` process name in error text, e.g. `'llama-server'`
- `_loadingLabel()` noun in the cancel message, e.g. `'image server'`
- `async _healthCheck()` true once the child accepts requests (a throw counts as "not yet")

Optional hooks (no-ops by default):

- `_initLaunchState(launch)` set launch-time fields (authKey, privatePort)
- `async _afterHealthy()` bring-up after health, before `ready` (the image
  AuthProxy); on failure it cleans up and rethrows
- `async _beforeForceKill()` runs in `stop()` before the kill (WSL `fuser -k`)
- `_afterStopped()` runs in `stop()` after the child is reaped
- `_extraStatus()` fields merged into `getStatus()`
- `_settleTimeoutMs()` settle window for `waitUntilSettled` (default 180000;
  video 600000, music 1200000)

- `_adoptable(launch)` whether a server launched like this can be reconnected to
  after an app restart (default true; the LLM supervisor refuses a WSL-hosted
  server and one on borrowed peer GPUs)

Protected helpers subclasses call: `_setState(next, payload)`, `_forceKill(child?)`,
`_disarmIdleTimer()`, `_withdrawStart()` with the `_activeStart` field for a
stop of their own (LlmRuntimeServer's `ensureStopped`), and
`_releaseUnconfirmed(child)` for a child that was killed but never reported its
exit.

## Methods and fields

- `start(launch, { shouldCancel })` with `launch = { binaryPath, args, plan: { port },
  cudaDevice?, extraEnv?, healthTimeoutMs?, killTree? }`. `killTree: true` says the
  process starts helpers of its own that hold the resources, so every kill of it
  goes to [ChildReaper](server/ChildReaper.md) with `tree`. Throws `Cannot start: server is <state>.`
  unless idle or error. Spawns from the binary's dir with
  [RuntimeSpawnEnv](server/RuntimeSpawnEnv.md) (passing `cudaDevice` and
  `extraEnv`), tracks the child in
  ChildProcessRegistry, polls `_healthCheck` every 200 ms up to
  `healthTimeoutMs` (default 5 min), then `_afterHealthy`, `ready`, arms the
  idle timer and returns `getStatus()`. A failed wait appends the stderr tail
  (`--- <noun> output (tail) ---`), kills the child and rejects. A start that
  was stopped before it finished rejects with `The <loading label> was stopped
  while it was loading.`: it does not spawn if it had not yet, and it leaves the
  state and the tracked child alone (see "Changes (2026-12-28)").
- `stop()` disarms the idle timer, withdraws any start in flight, goes
  `stopping`, runs `_beforeForceKill`, waits for the child to really exit
  ([ChildReaper](server/ChildReaper.md)), runs `_afterStopped`, goes `idle`,
  returns `getStatus()`. No-op when idle. When a new start began while the child
  was dying, it returns without `_afterStopped` or `idle`: the server is that
  start's.
- `claimLaunch(intendedPlan?)` takes the server for a launch that still has to be
  planned: the state goes `starting` at once and `intendedPlan` (what is known
  already, such as `{ modelId }`) is shown as `plan` until the real one arrives.
  Returns the claim for `start(launch, { claim })`. Throws `Cannot start: server
  is <state>.` (code `REFUSED`) unless idle or error.
- `abandonLaunch(claim)` gives a claimed server back (`idle`) when the launch
  failed before anything was spawned; a no-op for a stale claim or a start that
  failed on its own.
- `startPlanned(planLaunch, intendedPlan?)` the usual way to launch: claims,
  awaits `planLaunch()` for the launch, starts it, and abandons the claim in a
  `finally`. Resolves `getStatus()`.
- `enableRecovery({ key, snapshot?, restore?, adopt? })` records the running
  child in the [RuntimeLedger](server/RuntimeLedger.md) under `key`
  ([RuntimeRecovery](server/RuntimeRecovery.md)); `recover()` settles, once per
  app start, a server an earlier app left running and resolves `'adopted'`,
  `'ended'` or `'none'`. `canAdopt(launch)` and `adopt(record, leftover, claim)`
  are what RuntimeRecovery calls.
- `BaseRuntimeServer.isSuperseded(errOrResult)` true for the two codes that say
  another caller has the server: `WITHDRAWN` (`RUNTIME_START_WITHDRAWN`, a stop
  took the start away) and `REFUSED` (`RUNTIME_START_REFUSED`, the server was
  busy). Nothing retries or rescues such a start.
- `getStatus()` returns `{ state, port, pid, plan, startedAt, lastError, logs, ...extra }`.
- `setIdleTimeout(ms)`, `markActive()` idle unload window and activity.
- `holdIdle()` reference-counted hold on the idle unload; returns an
  idempotent release. `idleHeld` is true while any hold is open.
- `waitUntilSettled(timeoutMs?)` resolves `'ready' | 'error' | 'idle' | 'timeout'`.
- `BaseRuntimeServer.sleep(ms)`, `HEALTH_POLL_INTERVAL_MS` (200),
  `HEALTH_TIMEOUT_MS` (300000), `SETTLE_TIMEOUT_MS` (180000).
- Public fields: `state`, `child`, `port`, `plan`, `startedAt`, `lastError`,
  `idleMs`, `healthTimeoutMs`, and the getter `logRing` (live entries, max 400).
- Events: `state-change` `{ state, payload }`, `log` `{ ts, stream, line }`.

## Why

Stop waits for the real exit because callers spawn a replacement immediately,
and the old process must have released its VRAM. A child `error` event can fire
while the process is alive (a stdio pipe error), so the base SIGKILLs it before
going to `error`; otherwise the next start stacks a second server on the card.
`holdIdle` exists because a chat turn waiting on a long image render must not
come back to an unloaded chat model. `waitUntilSettled` lets routers coalesce
onto a start in progress instead of stopping and relaunching it.

TtsServerService does not extend this class: it runs a utilityProcess worker
with no port and no health endpoint. It shares only [IdleTimer](server/IdleTimer.md).

## Changes (2026-11-25, helpers of a tree-killed launcher)

A launch with `killTree` (Basalt's) has its helpers read once it serves ([ProcessDescendants](server/ProcessDescendants.md),
through the `_readDescendants` seam) and handed to [ChildProcessRegistry](../../shell/ChildProcessRegistry.md) `adopt`.
They are ended on every way out: after a stop or force kill (`_forceKill`), when the launcher dies on its own
(`_onChildExit`), and on a child error. Before this, a launcher that was already gone left its Python server and
engine running with the model in VRAM after the app quit.

Before a tree-killed launcher starts, the helpers an earlier session left running from the same runtime folder are
ended ([OrphanedRuntimeProcesses](server/OrphanedRuntimeProcesses.md), through the `_sweepOrphans` seam) and logged as
"ended N process(es) left running by an earlier session" (on Windows and Linux).

Since 2026-12-15 every launch waits on the sweep, not only a tree-killed one. A tree-killed launcher's leftovers are
matched by runtime folder (`wholeFolder: true`), any other server's by its exact binary (`wholeFolder: false`). A
session that crashed while frozen in a desktop notification left its router llama-server (`-ngl 0`, about 1.3 GB of
RAM) running beside the next session's, because a server without `killTree` was never swept. Matching such a server
by folder would be unsafe: a llama-server in `/usr/bin` gives the folder `/usr`, which would catch plasmashell and
pipewire. Since start() now awaits before spawning, a test that drives the child right after `start()` must let it
reach the spawn first.

## Changes (2026-12-28, one start owns the server)

Report: on a Windows box with two RTX 3090s, four engine starts for one model ran within eight seconds on
2026-12-23. One server tree kept 17 GiB of VRAM for five days while the app reported `idle`, and every later load
found the card nearly full. Two starts had overlapped: the first was still waiting on the leftover sweep (state
`starting`, no child yet) when `ensureStopped` found no child and set `idle`, so a second start was let in. Both
spawned, the second spawn replaced the only reference to the first child, and when the second child died its exit
handler cleared the reference. Nothing tracked the first server any more, and the leftover sweep skips processes
whose parent app is alive.

What holds now, for every subclass:

- Each `start` takes a token (`_beginLaunch`, kept in `_activeStart`). `stop()` and LlmRuntimeServer's
  `ensureStopped()` withdraw it (`_withdrawStart`). A start checks the token after every wait (the sweep, each health
  poll, `_afterHealthy`); once it lost it, it throws the "stopped while it was loading" error, does not spawn, and
  does not kill a child or set a state that is no longer its own.
- The exit and error handlers are wired with the child they belong to and return at once when that child is not the
  tracked one. A child that was killed and replaced can report late without clearing the newer child's reference,
  killing it, or moving the state.
- A stop whose child died while a new start was already let in (a listener starting on the `idle` event) leaves the
  launch state to that start instead of running `_afterStopped` and setting `idle` under it.

## Changes (2026-12-28, launches claim the server; no child is let go; reconnecting)

An audit of every model server after the fix above found the same hole one level up, in every family. A supervisor
read `idle` during the whole time a launch was being planned (runtime and model lookups, evictions, card reads,
ports), because the state only became `starting` inside `start()`. During that time a Stop, an app quit, a hotswap
eviction or a second launch saw an idle server: the stop did nothing and the spawn followed anyway, two launches
could both proceed, and the loser's cleanup could release the winner's card claim.

- **Launch claims.** `claimLaunch` makes the state `starting` at decision time, and `stop()` withdraws the claim
  like any other start, so the `start()` that follows throws the "stopped while it was loading" error and spawns
  nothing. Every launch site uses `startPlanned` (or the claim directly: the LLM launcher and the image slot launch).
  When the planned launch reaches `start()`, listeners get a second `state-change` to `starting`, now with the real
  plan, so anything that reads the plan or the cards at "load starting" reads them fresh.
- **Typed errors.** The two "another caller has the server" errors carry codes (`isSuperseded`). Before, a start
  that a Stop had cancelled looked like any failed start, and the LLM launcher's rescue and the chat path's retry
  started it again.
- **The stop reaps the child it saw.** `stop()` captures the child before its `_beforeForceKill` hook; a start that
  spawned during a slow hook (a WSL kill by port, a proxy closing) is no longer reaped by the older stop.
  `_endDescendants(child)` likewise ends only that child's helpers.
- **Lingering children.** A child is dropped from the tracked slot without its exit having been seen in three
  cases: a child `error` event, a reap that hit ChildReaper's ceiling, and (should a bug ever cause it) a new child
  assigned over a live one. `_trackChild` is the one place the slot is assigned and kills what it would replace.
  All such children stay in `_lingering` until their exit arrives, and every later stop and start kills them again.
- **No wedged `starting`.** A failing `_afterHealthy` that cleaned nothing up now ends the child and goes to
  `error`. The idle timer is disarmed whenever the state leaves `ready`: one left armed by a crash used to fire
  during the next start and stop it.
- **Reconnecting after an app kill.** With `enableRecovery`, the child is recorded at spawn and the record removed
  when the child ends. At the next app start `recover()` finds the record: a server that is still the recorded
  runtime with its app gone is reconnected to through `adopt` (the same path as a start from the health wait on,
  with an [AdoptedProcess](server/AdoptedProcess.md) standing in for the child and a 15 s health budget), so the
  model stays loaded and idle unload, stop and status work again; anything else is ended. The supervisor is
  claimed before the process table is read, so a request that arrives meanwhile waits for it. Output of a
  reconnected server is not captured: its pipes went with the app that spawned it.
  The helpers of a tree-killed launcher are added to the record once they are read: on Windows the launcher dies
  with the app and they are what is left, so the surviving one at the top is reconnected to.
