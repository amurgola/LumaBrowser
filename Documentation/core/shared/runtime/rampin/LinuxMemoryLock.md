# LinuxMemoryLock

`core/shared/runtime/rampin/LinuxMemoryLock.js`

The Linux RAM pin lock: [PosixMemoryLock](PosixMemoryLock.md) against glibc (`libc.so.6`, `RLIMIT_MEMLOCK` 8).
`prepare`, `mapFile`, `lockAsync`, `toBigLimit` and `limitError` are the base class's.

## The 8 MiB limit

A stock systemd session gives every program a hard locked-memory limit of 8 MiB (`DefaultLimitMEMLOCK`, the
kernel's own default since 5.16), so on an untouched desktop every model is refused here. The refusal's advice names
`/etc/security/limits.conf` and `LimitMEMLOCK=`; the app's own fix is [MemlockFix](MemlockFix.md), offered on the
RAM pin row.
