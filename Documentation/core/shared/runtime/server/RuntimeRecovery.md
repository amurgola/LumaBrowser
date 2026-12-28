# RuntimeRecovery

`core/shared/runtime/server/RuntimeRecovery.js`

One supervisor's link to the [RuntimeLedger](RuntimeLedger.md): records its child
while it runs and, at the next app start, settles what an earlier app left behind.
A leftover that is still the recorded server is reconnected to; one that cannot be
is ended.

## Methods

- `new RuntimeRecovery({ server, key, ledger, snapshot, restore, adopt, locate, end, log })`.
  `server` is the [BaseRuntimeServer](../BaseRuntimeServer.md), `key` names its
  record. `snapshot()` returns the owner's own bookkeeping to keep beside the launch
  (a VRAM claim); `restore(extra)` puts it back before a reconnected server is
  announced. `adopt: false` ends every leftover instead of reconnecting. `locate`
  and `end` are those of [OrphanedRuntimeProcesses](OrphanedRuntimeProcesses.md)
  and, with `ledger` and `log`, test seams.
- `remember(child, launch, startedAt, descendants = [])` writes the record, with the
  launcher's helpers when given (see "A launcher's helpers"); a child without a pid is
  ignored. Returns nothing.
- `forget()` removes this session's record. Returns nothing.
- `recover()` resolves `'adopted'`, `'ended'` or `'none'` (`ADOPTED`, `ENDED`,
  `NONE`). `'none'` also covers leftovers that had already ended or that run under a
  live app (`OWNED`).

## How a leftover is settled

| `locate` says | What happens | Record |
|---|---|---|
| `gone`, or the record names no binary or pid | nothing | deleted |
| `owned` | left alone | kept |
| `orphan` | adopted if allowed, else ended with its subtree | deleted |

It is adopted only when the record is from this app version, `server.canAdopt(launch)`
agrees, the server could be claimed, and no other leftover was adopted before it. An
adoption that fails (no answer to the health check) ends the leftover.

## Why

A killed app never runs its exit code, so its servers keep their VRAM and ports with
nothing tracking them. Reconnecting brings idle unload, stop and status back without
loading the model again.

- The server is claimed before the first wait, so a request that arrives during
  recovery waits for it instead of starting a second copy of the model.
- With `adopt: false` the server stays free: its own start sweeps the same processes.
- A record from another app version is not trusted, as the launch and plan shapes may
  have changed.

## A launcher's helpers (2026-12-28)

`remember(child, launch, startedAt, descendants)` also takes the helpers a tree-killed launcher started under it
(`[{ pid, name }]`, nearest first; the supervisor passes them once it has read them). On Windows a directly spawned
child dies with the app, but the helpers of a launcher (Basalt's Python server and its engine) outlive both, so the
recorded launcher pid alone would find nothing. At recovery the launcher and then each helper is located in turn;
those that are still this runtime with no live app above them are the leftovers, and the first is the one
reconnected to (a helper whose parent still runs is reached through that parent and is not listed). When the first
is reconnected to, any other surviving tree is ended; when it cannot be, all are. A launcher that still runs under a
live app keeps its record whatever its helpers read as.
