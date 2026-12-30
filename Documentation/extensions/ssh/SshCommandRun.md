# SshCommandRun

`extensions/ssh/SshCommandRun.js`

Runs one command on an open SSH connection (an ssh2 `exec` channel) and waits for it, bounded
in time and in size.

## Methods

- `new SshCommandRun(client, { spillDir })`: `spillDir` defaults to `<tmp>/luma-ssh`.
- `execute(command, { timeoutMs })` resolves
  `{ output, outputBytes, truncated, logPath, exitCode, signal, timedOut }`:
  - `output` is stdout and stderr together, as they arrived, through the command runner's
    [OutputCapture](../../core/shell/command-runner/OutputCapture.md): up to
    `MAX_CAPTURE_BYTES` (1 MB) is kept in memory; past that the tail is kept (`truncated`),
    and all of it is written to a local log file (`logPath`).
  - `exitCode` is the command's, or null when it was cut off, ended by a signal (`signal`)
    or the connection dropped (neither).
  - At `timeoutMs` the run resolves at once with `timedOut: true` and what was printed so
    far, then the remote program is sent `TERM` and the channel is closed. A server that does
    not pass signals on still loses the channel. A close that arrives later changes nothing.
  - Rejects when the server refuses to start the command.

Each command is a fresh non-interactive shell on the server: no terminal is allocated, so a
program that asks a question waits until the timeout.
