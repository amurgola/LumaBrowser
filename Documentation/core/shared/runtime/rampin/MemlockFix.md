# MemlockFix

`core/shared/runtime/rampin/MemlockFix.js`

The host's own fix for a RAM pin the locked-memory limit refused: says whether this host has one and runs it behind
the administrator prompt. Never throws.

## Methods

- `new MemlockFix({ platform, userId, processId, run })`: all optional test seams (this process, its user,
  `execFile`).
- `offerFor(blocker)` -> `{ label: 'Raise the limit', command }` or `null`. An offer exists on Linux for a
  `memlock-limit` blocker ([PosixMemoryLock](PosixMemoryLock.md)); `command` is the script of
  [MemlockFixCommands](MemlockFixCommands.md), shown to the user before they approve it.
- `apply(blocker)` -> `{ success }` or `{ success: false, error }`: runs `pkexec sh -c <script>` (the polkit
  prompt, as [Firewall](../../../network-sharing/Firewall.md) does). pkexec exit codes 126 and 127 read as a
  dismissed prompt, a missing pkexec says to run the command as root, anything else reports what the script printed.

macOS and Windows have no offer: macOS has no limit by default and Windows needs none.

## Not verified

The polkit prompt itself was not clicked through in a test (it needs a person); the script was run as root through
sudo instead. See [MemlockFixCommands](MemlockFixCommands.md).
