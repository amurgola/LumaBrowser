# RamPinWorker

`core/shared/runtime/rampin/RamPinWorker.js`

Entry script of the RAM pin utilityProcess. Loading the file starts the worker:
it connects to its parent through `RamPinMessagePort`, and hands every message
to a `RamPinSession` whose lock is the platform's `MemoryLock`. Never `require`
it; fork it.

## Methods

- `RamPinWorker.main()` runs at load. With no parent port (run directly) the
  process exits with code 1.
- `RamPinWorker._createLock(platform)` picks the lock by `LOCK_MODULES`: `WindowsMemoryLock` on `win32`,
  `LinuxMemoryLock` on `linux`, `MacMemoryLock` on `darwin` (any other platform gets the Linux one and reports its
  library load failure as an error message).

## Protocol

Over `process.parentPort` under Electron `utilityProcess`, or `process.send`
under a plain `child_process.fork` (tests):

- in: `{ type: 'pin', files: [{ path, sizeBytes }] }` (sizes are re-read from
  disk; the given `sizeBytes` is ignored)
- out: `{ type: 'progress', lockedBytes, totalBytes }` about every 1 GiB and at
  completion
- out: `{ type: 'pinned', totalBytes, seconds }`
- out: `{ type: 'error', message, blocker }`, then the process exits after 250 ms (`blocker` is null, or what
  the lock said stands in the way, see [PosixMemoryLock](PosixMemoryLock.md))
- in: `{ type: 'unpin' }` exits the process immediately

## Why it works

The OS backs all mappings of one file with a single set of physical pages
(Windows: one section object; Linux: the page cache). When llama-server later
opens the same paths it reads the pages this worker has wired, with zero copy.
The locks are per-process and die with this process, so "unpin" is simply
exiting, and a crash or app quit can never leak unevictable memory.
