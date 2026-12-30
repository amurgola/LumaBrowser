# SshCredentials

`extensions/ssh/SshCredentials.js`

The secrets of each saved SSH connection, kept in a sealed secret store and never on the
connection record: the password of a password sign-in, or the passphrase of a key file. The
ssh-agent holds its own.

## Methods

- `new SshCredentials(secrets)`: `secrets` has `get(id)`, `set(id, value)`, `delete(id)`,
  `has(id)` over strings ([TriggerSecrets](../../core/llm-server/chat/triggers/TriggerSecrets.md)
  in the app, where an empty value deletes).
- `save(config, values)`: `values` is `{ password?, passphrase? }`. The slot the config's
  `authMethod` uses (`SLOT_OF_METHOD`: `password` -> `password`, `key` -> `passphrase`) is
  stored when a value is given: `''` clears it, `undefined` or `null` leaves it as it is.
  The other slot is deleted, so a change of sign-in method drops the old secret.
- `read(connectionId)` -> `{ password, passphrase }`, each the plaintext or null.
- `stored(connectionId)` -> `{ password, passphrase }` as booleans, for rows.
- `remove(connectionId)`: deletes both.

Secret ids are `ssh.<connection id>.<slot>`.
