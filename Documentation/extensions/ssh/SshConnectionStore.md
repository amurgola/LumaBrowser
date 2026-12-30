# SshConnectionStore

`extensions/ssh/SshConnectionStore.js`

Persists the user's SSH connections as one JSON array under the settings key
`ssh.connections`, on [JsonCollectionStore](../../core/database/JsonCollectionStore.md)
(`list`, `get`, `delete`). Names are unique without regard to case, so a name can stand for
a connection.

## Methods

- `new SshConnectionStore(rawDb)` (`context.db.getRawDb()`).
- `create(input)`: normalized and validated by [SshConnectionConfig](SshConnectionConfig.md);
  throws `A connection named "<name>" already exists`; returns
  `{ id: '<slug>-<6 chars>', ...config, createdAt, updatedAt }`.
- `update(id, patch)`: the stored record merged with the patch and normalized again, so a
  change of sign-in method rewrites the fields it owns; the id is kept; null for an unknown id.
- `find(reference)`: the connection with this id, else the one with this name (trimmed, any
  case); null when neither exists or the reference is empty.
