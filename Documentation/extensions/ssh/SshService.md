# SshService

`extensions/ssh/SshService.js`

The SSH operations the Setup tab, the REST routes and the MCP tools share. A connection is
named by its id or its name (`reference`) everywhere; an unknown one throws
`No SSH connection named "<reference>"` with `error.code === SshService.NOT_FOUND`.

## Methods

- `new SshService({ store, credentials, hostKeys, manager })`.
- `rows()`, `get(reference)`: a row is `{ id, name, host, port, username, authMethod,
  privateKeyPath, hasPassword, hasPassphrase, hostKey, status, error, connectedAt,
  hostKeyChanged }`: the config, whether a secret is saved (never the secret), the trusted
  host key fingerprint or null, and [SshConnectionManager](SshConnectionManager.md)'s state.
- `create(input)`: the config fields plus optional `password` / `passphrase`; returns the row.
- `update(reference, patch)`: stores the change, saves a secret that was sent (an omitted
  one is kept), and closes the live session so the next use dials with the new settings.
- `remove(reference)`: closes the session, deletes the secrets and the config; returns the
  store's boolean. The trusted host key stays: it belongs to the host, which another
  connection may name too.
- `connect(reference)`: dials now; resolves the row, whose `status` and `error` say how it
  went (a failed sign-in is not a throw).
- `disconnect(reference)`: the row.
- `run(reference, command, { timeoutSeconds })`: trims the command
  (`A command is required` when empty, before any dial), takes the manager's session
  (connecting first when needed; a failed dial throws its reason) and resolves
  `{ connection: <name>, command, ...`[SshCommandRun](SshCommandRun.md)` result }`. The wait is
  `timeoutSeconds`, `DEFAULT_RUN_SECONDS` (60) without a positive number, and at most
  `MAX_RUN_SECONDS` (600).
- `forgetHostKey(reference)`: closes the session and forgets the host's saved key; the next
  connection trusts the key the server presents then.
