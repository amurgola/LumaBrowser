# IdentitySettingRepository

`extensions/personal-hub/contacts/IdentitySettingRepository.js`

Plain queries over `hub_identity_settings (identity_key, context_id,
shared, updated_at)`: what the user said about one address or handle, by
its [IdentityKey](IdentityKey.md). `context_id` is the context the address
belongs to (mail from it is filed there, see
[ContextService](../context/ContextService.md)); `shared` marks a team or
role mailbox, or an address that serves two companies, which never joins
people ([ContactService](ContactService.md)).

## Methods

- `get(key)` -> `{ key, contextId, shared }` or `null`.
- `many(keys)` -> `Map` key -> setting, for the keys that have one.
- `save(key, { contextId, shared })`: update, else insert (no upsert
  clause, which the DatabaseService table scanner misreads).
- `delete(key)` -> whether a row went.
