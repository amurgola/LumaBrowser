# IdentityKey

`extensions/personal-hub/contacts/IdentityKey.js`

The key one way of reaching a person is known by, whatever rows the people
memory keeps for it in `hub_contact_identities` (one row per app, handle
and the context it was filed under when seen).

- An address is one identity wherever it shows up: key `mail|<address>`,
  whatever the app (Gmail, Proton) or the context.
- A name on an app is one account per workspace, and the Hub tells
  workspaces apart by the context they are filed under: key
  `<app>|<contextId>|<name>`. Casey on the Vendera Slack and Casey on the
  Artella Slack are two identities of one person.

What the user says about an identity (its context, whether it is shared)
is kept per key in `hub_identity_settings`
([IdentitySettingRepository](IdentitySettingRepository.md)); moving or
splitting an identity moves every row of its key
([ContactService](ContactService.md)).

## Methods

- `of(identity)` -> the key of a row `{ app, handle, contextId }`.
- `isAddress(handle)` -> whether a handle is an address (has an `@`).
- `group(identities)` -> `[{ key, rows }]`, rows that are one identity
  together, in the order their first row comes.
