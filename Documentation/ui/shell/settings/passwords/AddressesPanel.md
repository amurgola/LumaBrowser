# AddressesPanel

`ui/shell/settings/passwords/AddressesPanel.js`

Settings > Passwords & autofill > Addresses and contact info. Lists the saved profiles, with add, edit and delete
(Delete asks for a second click within 3 s), and the "Offer to save addresses" switch. The editor's fields come from
main (`vaultAPI.status().profileFields`), so the form and the page-side field matching never disagree.

## Drawing

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `#gsAddrSection` in `index.html`. The offer switch is bound to `offerAddresses`; the editor's name, assistant box and error to the `editor` object (`EMPTY_EDITOR`: `open` for the form's `hidden`, `id`, `title`, `aiAccess`, `error`). The profile fields are the `addressFields` list (`res-container`) (`addressField` template, each input bound to its row's `value`), so Save reads the typed values from the rows. The list is the `addresses` list (`res-container`) of [PasswordsTemplates](PasswordsTemplates.md) `vaultRow`s with no secret cell; the empty line shows while it is empty. Delete arms through [DeleteArming](DeleteArming.md).

## Methods

- `install()`, `refresh()`, `render()`, `openEditor(id)`, `closeEditor()`.
- Statics: `summary(profile)`, `fieldRows(fields, profile)` (the editor's `{ key, label, value }` rows); `EMPTY_EDITOR`, `FIELD` (the `addressField` template).

## Globals

Reads `window.vaultAPI`.

## Assistant access

`new AddressesPanel({ security })`. The editor's "Let the assistant fill forms with this address" box sets
`aiAccess` (after `security.request()`); rows with it carry an "Assistant" tag.
