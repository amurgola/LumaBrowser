# WorkspaceSlots

`core/terminal/workspace/WorkspaceSlots.js`

The pool of workspace folder names (`luma-terminal-1`, `luma-terminal-2`, ...) for
[TerminalWorkspace](TerminalWorkspace.md). A session takes the lowest free slot and keeps it until released; a freed
slot is reused by the next terminal. The pool lives in memory: one app instance runs per user data folder (the
single-instance lock), so no other process hands out the same names.

## Methods

- `acquire(sessionId)` -> the folder name of the session's slot (the same one on every call).
- `release(sessionId)`, `holds(sessionId)`.
- `WorkspaceSlots.nameOf(slot)` -> `luma-terminal-<slot>`.
