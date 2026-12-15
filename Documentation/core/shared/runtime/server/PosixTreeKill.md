# PosixTreeKill

`core/shared/runtime/server/PosixTreeKill.js`

Ends processes with their whole subtree on Linux, the counterpart of
`taskkill /T` for the [orphan sweep](OrphanedRuntimeProcesses.md).

## Methods

- `PosixTreeKill.killAll(roots, { readRows, kill })` -> the pids signalled. Reads
  a fresh process table ([LinuxProcessTable](LinuxProcessTable.md)) once, and for
  each `{ pid, name }` root that still runs under that name (a reused pid is left
  alone) sends SIGKILL to the root and every process under it
  ([ProcessDescendants](ProcessDescendants.md) `descendantsOf`). A process already
  gone is skipped. Nothing to end reads nothing.
