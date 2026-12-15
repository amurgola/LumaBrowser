# PasswordsPanel

`ui/shell/settings/passwords/PasswordsPanel.js`

Settings > Passwords & autofill (`#passwordsSettings`; logins only, addresses are [AddressesPanel](AddressesPanel.md); styles in `ui/shell/css/settings-passwords.css`). It has:
- the "Offer to save passwords" switch;
- search;
- an Add / Edit form (site, username, password with Show and Generate, note);
- rows with Show / Copy / Edit / Delete (Delete asks for a second click within 3 s);
- CSV Import (Chrome, Edge, Firefox, Bitwarden) and Export, the export toast warning that the file is not encrypted;
- the never-saved sites with Remove.

The status line says how the vault is stored. A warning shows for an unreadable vault or a system without a keychain.

Lists arrive without passwords. A password is fetched only on Show, Copy or Edit, and shown ones are dropped on every
refresh and when Settings closes.

## Drawing

Three [ResonantViews](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `index.html`, around the unlock form [VaultSecurityPanel](VaultSecurityPanel.md) owns (hosts never nest):
- `#gsVaultHead` (a `display: contents` holder of the status line and the warning): `statusText`, `warning` (the callout's `hidden` follows it);
- `#gsVaultBody`: the offer switch, search, Add / Import / Export (Export disabled while `loginCount` is 0), the editor bound two-way to the `editor` object (`EMPTY_EDITOR`: `open`, `id`, `origin`, `username`, `password`, `notes`, `totp`, `aiAccess`, `error`; `showPassword` sets the password box's `type` and which of Show / Hide the button shows); opening or closing the editor replaces the object, and the `logins` list (`res-container`) of [PasswordsTemplates](PasswordsTemplates.md) `vaultRow`s with its empty line;
- `#gsVaultNeverSection`: the `never` list (`res-container`) of [PasswordsTemplates](PasswordsTemplates.md) `neverRow`s with Remove, and its empty line.

A row's buttons are `settingsTableAction` entries whose `target` is the login id; Delete arms through [DeleteArming](DeleteArming.md). A refresh gives the lists new rows by id, so unchanged rows keep their elements.

## Methods

- `new PasswordsPanel({ feedback })`, `install()`, `refresh()`, `render()`, `openEditor(id)`, `closeEditor()`.
- Statics: `filter(items, query)`, `warningFor(status)`, `importSummary(res)`; `MASK`, `INTRO`, `EMPTY_EDITOR`.

## Globals

Reads `window.vaultAPI`.

## Master password and assistant access

`new PasswordsPanel({ feedback, security })`. Show, Copy, Edit and Export first call `security.request()`
([VaultSecurityPanel](VaultSecurityPanel.md)). The editor's "Let the assistant sign in with this login" box sets
`aiAccess`, and rows with it carry an "Assistant" tag.

## Two-factor

The editor has a "2FA secret" field (setup key or otpauth:// link). Rows with one carry a "2FA" tag and a Code button that copies the current code (behind the master password).
