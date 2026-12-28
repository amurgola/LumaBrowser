# MemlockFixCommands

`core/shared/runtime/rampin/MemlockFixCommands.js`

Pure builder for the root script that lifts the Linux locked-memory limit for one user. Nothing here runs anything;
[MemlockFix](MemlockFix.md) runs it.

## Methods

- `linuxScript({ userId, processId, softBytes })`: the script text. `softBytes` of 0 falls back to
  `DEFAULT_SOFT_BYTES` (8 MiB).
- `systemdDropInDir(userId)`: `/etc/systemd/system/user@<uid>.service.d`.
- Constants: `DROP_IN_NAME` (`90-lumabrowser-memlock.conf`), `LIMITS_FILE`
  (`/etc/security/limits.d/90-lumabrowser-memlock.conf`).

Every value written into the script must be a whole number (`_integer` throws otherwise), so nothing needs quoting.

## What the script does

1. systemd hosts: writes `LimitMEMLOCK=<soft>:infinity` as a drop-in of that user's session manager
   (`user@<uid>.service`) and reloads systemd. The manager hands the limits it started with to everything it
   starts, so this holds from the next login on.
2. Hosts with `/etc/security/limits.d`: writes `:<uid> hard memlock unlimited` for logins that go through PAM (a
   console, SSH).
3. Raises the hard limit of the user's running processes with `prlimit --memlock=:unlimited` (one that exited
   meanwhile is skipped), so whatever they start before the next login inherits it.
4. Raises it on the app's own process, last and unguarded: the next pin worker inherits it, and a failure here fails
   the fix.

## Why only the hard limit

The limit cannot be set per file, only per process. Raising the hard limit and leaving the soft limit where it was
(8 MiB) is the closest thing: every program still starts with the same limit as before, and the only one that
behaves differently is one that raises its own soft limit, which the RAM pin worker does. To undo the fix, delete
the two files and log in again.

## Verified

2026-12-28 on CachyOS (systemd 262): the script run as root from a blocked Electron instance let it pin a 22 GB
GGUF without a restart; the same drop-in on root's session manager gave its children `8388608:unlimited` (without
it `8388608:8388608`); a PAM login (`su -l`) showed hard unlimited, soft 8192 kB.
