# SshSetupActions

`extensions/ssh/SshSetupActions.js`

Backend of the "SSH" Setup tab, reached over the auth-free `setup.invoke` IPC so an API-key
requirement never blocks it.

## Methods

- `new SshSetupActions({ getService })`: `getService()` returns the
  [SshService](SshService.md) or null while inactive.
- `invoke(action, payload)`: every reply carries `connections` (the refreshed rows).
  - `list` -> `{ connections }`
  - `create` (payload = the config fields plus an optional secret) -> `{ connection, connections }`
  - `update` (`{ id, patch }`) -> `{ connection, connections }`
  - `delete` (`{ id }`) -> `{ removed, connections }`
  - `connect` (`{ id }`) -> `{ connection, connections }`; a failed sign-in is the row's
    `status: 'error'`, not a throw
  - `disconnect` (`{ id }`) -> `{ connection, connections }`
  - `forgetHostKey` (`{ id }`) -> `{ connection, connections }`

  Throws `SSH is not ready` while inactive and `Unknown action: <action>` otherwise
  (inherited object keys such as `toString` included).
