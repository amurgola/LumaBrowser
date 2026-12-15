# LinuxProcessTable

`core/shared/runtime/server/LinuxProcessTable.js`

The Linux process table, read from `/proc` in the row shape the Windows reader
gives, so [OrphanedRuntimeProcesses](OrphanedRuntimeProcesses.md) reads both the
same way.

## Methods

- `LinuxProcessTable.read({ procDir, fsOps })` -> rows `{ ProcessId,
  ParentProcessId, Name, ExecutablePath, CommandLine, Program }`; `[]` when `/proc`
  cannot be listed.
  - `Name` and the parent come from `/proc/<pid>/stat`; the name ends at the last
    `)`, as it may hold spaces and parentheses (and is cut to 15 characters by
    the kernel).
  - `ExecutablePath` is the `exe` link (`''` when this user may not read it).
  - `CommandLine` is the arguments joined by spaces; `Program` is `argv[0]`, the
    program as started (a venv's python resolves its exe to the system python).
  - A process that ends while it is read is skipped.
