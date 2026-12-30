# TabStore

`ui/shell/tabs/TabStore.js`

The renderer's mirror of main's tabs (main is the source of truth) and the active tab id. Extension renderers read the same Map through BrowserRenderer.

## Methods

- `tabs` (Map), `activeTabId`.
- `TabStore.entryFrom(state)`.
- `TabStore.entryFrom(state)` copies `signIn` (null, or `{ reason, reporters }` while a detector reports the persisted tab signed out).
- `entryFrom` also copies `customTitle`, the user's own name for the tab (`''` for none).
- `get`, `has`, `set`, `delete`, `values`, `entries`, `active()`, `keepAliveCount()`, `signedOutCount()` (persisted tabs with a sign-in flag; the persisted-tabs button turns red while it is above zero).

## Globals

None.
