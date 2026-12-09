# ProcessFacts

`core/llm-server/diagnostics/ProcessFacts.js`

Reads a process's owner and parent from `/proc` on Linux; elsewhere it answers
unknown.

## Methods

- `new ProcessFacts({ readFile?, platform?, currentUid? })`: all test seams,
  defaulting to `fs.readFileSync`, `process.platform` and `process.getuid()`.
- `ownerIsCurrentUser(pid)`: the real uid from `/proc/<pid>/status` against
  the current user; `null` when unreadable or not on Linux.
- `isDescendantOf(pid, ancestorPid)`: walks parents from `/proc/<pid>/stat`
  (read after the last `)`, as the command name may hold spaces and
  parentheses), up to `MAX_ANCESTRY` (32) steps, stopping at pid 1; `false`
  where parents cannot be read.

## Why

[GpuProcessPolicy](GpuProcessPolicy.md) needs "is this the app's own server"
and "is this another user's process". On Windows neither is read yet, so the
app's own servers there are not told apart from other processes (unverified on
Windows; ending one shows as the server exiting).
