# MacMemoryLock

`core/shared/runtime/rampin/MacMemoryLock.js`

The macOS RAM pin lock (added 2026-12-28): [PosixMemoryLock](PosixMemoryLock.md) against `libSystem.B.dylib`, where
`RLIMIT_MEMLOCK` is number 6. `prepare`, `mapFile`, `lockAsync` and `limitError` are the base class's.

macOS sets no locked-memory limit by default (`getrlimit` gives 2^63 - 1), so a refusal there means something
lowered it for the session; the advice says so. There is no app-side fix for that case
([MemlockFix](MemlockFix.md) offers one on Linux only).

## Verified

2026-12-28 on the macOS 26 test VM (x86_64): a 1 GiB file pinned through the real worker on both routes (plain
node and Electron `utilityProcess`), `vm_stat` wired memory rose by the file size while pinned (2594 to 3621 MiB)
and fell back on stop. With the file cache full the pin was first refused by the fit gate; that is what
[AvailableMemory](../AvailableMemory.md) fixes. Not run on Apple silicon, and not with a real model.
