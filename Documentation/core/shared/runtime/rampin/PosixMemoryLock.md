# PosixMemoryLock

`core/shared/runtime/rampin/PosixMemoryLock.js`

The shared [MemoryLock](MemoryLock.md) of Linux and macOS: `mlock` on a read-only `MAP_SHARED` mmap, called
through koffi. [LinuxMemoryLock](LinuxMemoryLock.md) and [MacMemoryLock](MacMemoryLock.md) only name the C library,
the number `RLIMIT_MEMLOCK` has there and the advice for raising it (`LIBRARY`, `RLIMIT_MEMLOCK`, `RAISE_ADVICE`).

## Methods

- `new <Subclass>()` loads the subclass's C library and binds `open`, `mmap`, `mlock`, `getrlimit`, `setrlimit`.
- `prepare(totalBytes)` raises the soft `RLIMIT_MEMLOCK` to the hard limit, then throws `limitError` when the hard
  limit is below `totalBytes`. If `getrlimit` fails, the limit is treated as 0 and the pin is refused.
- `mapFile(file)` opens read-only and mmaps `file.sizeBytes`; failures throw with the errno.
- `lockAsync(address, length)` runs `mlock` on the libuv threadpool.
- `toBigLimit(value)` converts a koffi rlimit field to BigInt; Numbers at or above 2^62 count as `RLIM_INFINITY`,
  because koffi may return uint64 fields as imprecise Numbers.
- `limitError(limitBytes, totalBytes, softBytes)` returns `null` when the limit is unlimited or large enough,
  otherwise an Error with the subclass's advice and a `blocker`: `{ code: 'memlock-limit', hardBytes, softBytes }`.
  macOS reports "no limit" as 2^63 - 1, which is simply larger than any model.

## The blocker

[RamPinSession](RamPinSession.md) posts the error's `blocker` to the parent, and [RamPinService](RamPinService.md)
asks [MemlockFix](MemlockFix.md) whether this host can lift it. `softBytes` is the session's soft limit before the
worker raised its own, so the fix can leave it as it was.

## Why

The default soft limit is small. Raising the soft limit to the hard limit needs no privileges, and checking up front
gives a useful message (and a fix) instead of a bare `mlock` failure halfway through a model.
