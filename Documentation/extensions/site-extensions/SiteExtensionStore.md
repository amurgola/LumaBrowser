# SiteExtensionStore

`extensions/site-extensions/SiteExtensionStore.js`

Plain queries over `site_extensions`. Records come back as
`{ id, site, name, description, css, js, enabled, conversationId, lastError, createdAt, updatedAt }`.

## Methods

- `new SiteExtensionStore(db)`: `db` is the add-on's DatabaseService.
- `list()`: every extension, by site then name.
- `get(id)`: one, or null.
- `create(definition)`: `{ site, name, description, css, js, enabled?, conversationId? }`, already normalized by
  [SiteExtensionSpec](SiteExtensionSpec.md). Enabled unless told otherwise.
- `update(id, patch)`: any of `site`, `name`, `description`, `css`, `js`, `enabled`, `conversationId`,
  `lastError`; `undefined` keys are left alone, `null` clears. `updatedAt` moves only when the patch carries `css`
  or `js`, so a rename, the switch and a recorded error do not make pages think the code changed.
- `remove(id)`: true when it existed.
