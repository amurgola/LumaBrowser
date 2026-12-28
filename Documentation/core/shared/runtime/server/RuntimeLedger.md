# RuntimeLedger

`core/shared/runtime/server/RuntimeLedger.js`

The on-disk record of the native servers this app has running: one small JSON file
per supervisor key and app pid, written when a child is spawned and removed when it
ends. A file still there at the next app start names a server whose app died without
stopping it, which [RuntimeRecovery](RuntimeRecovery.md) reconnects to or ends.

## Methods

- `new RuntimeLedger({ fsOps, pid })`: both are test seams. The app uses the one
  instance `RuntimeLedger.shared`.
- `configure({ dir, appVersion })` sets the folder and the version put in each
  record. Until it runs, nothing is recorded and nothing is reported. Returns nothing.
- `appVersion`: the configured version, or null.
- `write(key, record)` -> true when the record (`{ pid, startedAt, launch, extra }`)
  was saved with `key`, `appPid` and `appVersion` added; false when unconfigured or
  when it could not be saved. Never throws. Replaces this session's earlier record
  for the key.
- `remove(key)` deletes the record this session wrote for the key. A record of
  another session is left alone. Returns nothing.
- `leftBy(key)` -> `[{ file, record }]` for the key that this session did not write.
  A file that is not a readable record is deleted and skipped.
- `discard(file)` deletes a file `leftBy` named; one already gone is ignored, and one
  this session has written since is kept (see "A record re-owned under the same pid").
  Returns nothing.
- `RuntimeLedger.FILE_SUFFIX` (`.json`), `RuntimeLedger.FILE_MODE` (`0o600`).

## Files

`<encoded key>.<app pid>.json`. The key is URI-encoded with its dots encoded too, so
`image:edit` is a valid Windows file name and the dot before the pid is the only
one: `image` never picks up the files of `image.edit`. A file is written under
a `.tmp` name and then renamed, so a kill during the write leaves no half record.

## Why

Tracking only in memory loses a server when the app is killed: nothing runs the exit
code, the server keeps its VRAM and its port, and the next session does not know it.

- The pid in the name keeps two running instances from overwriting each other.
- Pids are reused, so a file under this session's own pid counts as left behind
  until this session has written that key itself.
- A record is not proof of a live server. The caller checks the process with
  [OrphanedRuntimeProcesses](OrphanedRuntimeProcesses.md) `locate`.
- The launch may carry the server's API key, so the file is readable by the user
  alone where the system has file modes.
- A server runs the same whether or not it was recorded, so a failed write is
  reported and never thrown.

## A record re-owned under the same pid

When the earlier app had the pid this one has, the leftover file and this session's own file are the same path. A
reconnect writes the new record to it before the leftover is discarded, so `discard(file)` leaves alone any file this
session has written since; `remove(key)` still deletes it. Without this a reconnected server lost its record, and a
second kill of the app left nothing to reconnect from.
