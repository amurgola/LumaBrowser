# DeleteArming

`ui/shell/settings/passwords/DeleteArming.js`

The two-click delete of the vault lists (logins, addresses, keys): the first click arms a row (its button reads Confirm, see `PasswordsTemplates.deleteAction`), a second within `CONFIRM_MS` (3 s) confirms it, and the arming runs out by itself.

## Methods

- `new DeleteArming({ onChange, ms })`: `onChange()` redraws the list after arming and after it runs out.
- `isArmed(id)`, `confirm(id)` (true when this click confirms an armed row, else arms it).
