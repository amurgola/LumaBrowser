# RelayAccount

`extensions/moonlight/relay/RelayAccount.js`

The one account the add-on has on its relay. The user never sees it: the add-on signs in with it on their behalf.

## Methods

- `new RelayAccount(db, { randomBytes })`: `db` is the extension's own database service, or `null` for a new password each run.
- `read()` -> `{ name, password }`. The name is always `luma`; the password is drawn at random (24 bytes) on first use and kept with the add-on's settings under `relayAccount`.

## Why

The relay makes whoever signs in first its administrator, so a name and a password made up here are all the setup it needs.
