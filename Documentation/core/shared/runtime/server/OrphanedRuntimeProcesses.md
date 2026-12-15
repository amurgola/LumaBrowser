# OrphanedRuntimeProcesses

`core/shared/runtime/server/OrphanedRuntimeProcesses.js`

Finds and ends the processes a runtime left behind when the app that started
them is gone (a crash, a forced kill, an older build): processes from the
runtime's own folder whose parent no longer exists. Such a Basalt server kept the
model in VRAM and its port bound, and the next launch's health check reached it
instead of the new server: the model showed "ready", then "failed to load", and
the old server answered (2026-11-25). A process still owned by a live app (another
LumaBrowser, a test instance) is left alone.

Windows and Linux are covered (Linux since 2026-12-09); macOS finds nothing.

| | Windows | Linux |
|---|---|---|
| Process table | `Win32_Process` through PowerShell ([ProcessDescendants](ProcessDescendants.md) `readWindowsProcesses`) | `/proc` ([LinuxProcessTable](LinuxProcessTable.md)) |
| Orphan's parent | gone | gone, PID 1, or a reaper (`systemd`, `init`): the kernel hands an orphan to PID 1 or to a subreaper, `systemd --user` on a desktop |
| From the folder | exe in the folder, or the folder anywhere in the command line | exe or `argv[0]` in the folder (Basalt's server is `<folder>/.venv/bin/python`; its exe resolves to the system python) |
| Tree kill | `taskkill /T`, name-checked ([ProcessDescendants](ProcessDescendants.md) `killAll`) | SIGKILL to the root and its subtree, name-checked ([PosixTreeKill](PosixTreeKill.md)) |

Linux is stricter about "from the folder" because a desktop app is a child of
`systemd --user` there: an editor opened on a file in the runtimes folder has the
folder in its command line and a reaper for a parent, and must not be ended.

## Methods

- `OrphanedRuntimeProcesses.find(binaryPath, { platform, readProcesses })`:
  `[{ pid, name }]` of the orphaned subtree roots; `[]` on a system without a
  reader or when the process table cannot be read.
- `OrphanedRuntimeProcesses.orphansIn(rows, folder)`: the rule above over the
  rows (both readers give the `Win32_Process` shape; Linux rows add `Program`,
  which selects the stricter folder test). Their own children are reached by the
  tree kill. Case-insensitive.
- `OrphanedRuntimeProcesses.runtimeFolder(binaryPath)`: the version folder above
  `bin`, else the binary's own folder. Read with Windows path rules, which split on
  both separators, so it serves both process tables.
- `OrphanedRuntimeProcesses.sweep(binaryPath, { platform, find, killAll })`: ends
  what `find` returns with the platform's tree kill (`KILLERS`) and resolves the list.
- `READERS`, `KILLERS` (per platform), `REAPER_NAMES`.

[BaseRuntimeServer](../BaseRuntimeServer.md) sweeps before it starts a
tree-killed launcher.

Checked live on this PC 2026-12-09: the running Basalt (under the live app) was
not named; a throwaway server and two engines started from a scratch runtime
folder and orphaned to `systemd --user` were all ended.
