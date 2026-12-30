# SshConnectionManager

`extensions/ssh/SshConnectionManager.js`

Holds the live SSH sessions, one per saved connection, and each connection's state for the
rows the Setup tab and the tools show.

## Methods

- `new SshConnectionManager({ credentials, hostKeys, createClient, optionSeams, logger })`:
  [SshCredentials](SshCredentials.md), [SshHostKeys](SshHostKeys.md); `createClient`
  defaults to `new (require('ssh2').Client)()`; `optionSeams` goes to
  [SshConnectOptions](SshConnectOptions.md)`.build`.
- `connect(config)`: closes a session the connection already had and dials afresh. Never
  throws: resolves `statusOf(config.id)`, whose `status` is `connected` or `error`.
- `session(config)`: the connection's open [SshSession](SshSession.md); else the outcome of
  a dial already in flight (no second dial); else a new dial. Throws
  `Could not connect to "<name>": <reason>`.
- `disconnect(connectionId)`, `disconnectAll()`: close and forget; the connection reports
  `idle` again.
- `statusOf(connectionId)` -> `{ status, error, connectedAt, hostKeyChanged }` with status
  `idle` (never dialled, or closed), `connecting`, `connected` or `error`.

## States

| Event | Row afterwards |
| --- | --- |
| Dial succeeds | `connected`, `connectedAt` set |
| Sign-in cannot be prepared (no password saved, key file unreadable, no agent) | `error` with that reason; nothing is dialled |
| Server unreachable or sign-in refused | `error` with the client's reason |
| Host key differs from the saved one | `error`, `hostKeyChanged: true`, the message names the host and both fingerprints |
| Open session ends with an error (keepalive timeout, reset) | `error`: `Connection lost: <reason>` |
| Server closes an open session cleanly | `idle` |

A session that ends by itself is redialled by the next `session()` call. The close of a
session that was already replaced or disconnected changes nothing.
