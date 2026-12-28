# AdoptedProcess

`core/shared/runtime/server/AdoptedProcess.js`

Stands in for the `ChildProcess` of a server this app did not spawn: one an earlier
app left running and this one reconnected to. An `EventEmitter` with the parts a
supervisor uses.

## Methods

- `new AdoptedProcess({ pid, name, platform, isRunning, killNamed, signal })` starts
  watching the pid at once. `name` is the process name it was found under. The last
  four are test seams.
- `kill(signal = 'SIGTERM')` -> true, or false once the exit was seen. Errors are
  ignored. On Windows it ends the whole tree by pid and name
  (`ChildProcessRegistry.killTreeNamed`), whatever the signal. Elsewhere it signals
  the pid, only while `isRunning` holds.
- `exit` event `(exitCode, signalCode)`, once: `(-1, null)` when the process ended on
  its own, `(null, signal)` with the last signal when `kill` was called.
- `AdoptedProcess.isRunning(pid, name, { platform, nameOf, signal })` -> boolean. On
  Linux, whether the pid runs under that name
  ([LinuxProcessTable](LinuxProcessTable.md) `nameOf`). Elsewhere, whether the pid
  exists (signal 0; a permission error means it does).
- Fields: `pid`, `name`, `exitCode`, `signalCode`, `stdout` and `stderr` (emitters
  that never emit), `killsOwnTree` (true on Windows, read by
  [ChildReaper](ChildReaper.md)).
- `AdoptedProcess.POLL_MS` (2000), `KILL_POLL_MS` (100, used after a kill),
  `UNKNOWN_EXIT_CODE` (-1).

## Why

The system reports a process's end, its exit code and its output only to its parent,
and that parent is gone. So the exit is found by polling, the code is unknown, and
the output streams stay empty. After a kill a stop is waiting for the exit, so the
poll is twenty times faster.

A pid is reused once its process ends, and this app holds no handle that would keep
it reserved. On Linux every check and signal therefore asks for the name too. On
Windows and macOS only the pid's existence can be told cheaply: a reused pid would
read as still running there. The Windows kill checks the name; the macOS one cannot,
but nothing is adopted there, as its process table is not read.
