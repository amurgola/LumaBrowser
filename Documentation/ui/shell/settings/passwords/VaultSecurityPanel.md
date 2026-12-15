# VaultSecurityPanel

`ui/shell/settings/passwords/VaultSecurityPanel.js`

Settings > Passwords & autofill > Master password and assistant access:
- set, change or remove the master password;
- lock now;
- "Lock after" (5, 15, 60 or 240 minutes);
- "Outside AI tools may use the vault";
- "Recent assistant use", the latest 20 rows of the audit, with Clear.

It also owns the inline unlock form. `request()` resolves true at once without a master password; with one it shows
the form and resolves when the user unlocks (false on Cancel or when Settings closes). PasswordsPanel and
AddressesPanel call it before showing, copying, editing or exporting a password, and before opening an item to the
assistant.

## Drawing

Two [ResonantViews](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `index.html`: the section `#gsVaultLockSection` (the `lock` object from `lockView(state)`: its words `text`, Set / Change, Lock now and Remove shown by `set` / `unlocked`, the "Lock after" select bound to `lock.idleMinutes` and disabled without a master password; the master password form bound to the `lockForm` object (`EMPTY_LOCK_FORM`: `open`, `mode` hiding the boxes a mode does not use, `current`, `next`, `confirm`, `error`); the outside-tools switch; the `audit` list (`res-container`) of [PasswordsTemplates](PasswordsTemplates.md) `auditRow`s and its empty line, Clear disabled while empty), and the unlock form's holder `#gsVaultUnlockHost` (the `unlock` object, `EMPTY_UNLOCK`: `open`, `password`, `error`).

## Methods

- `new VaultSecurityPanel({ feedback })`, `install()`, `refresh()`, `render()`, `request()`, `onChange(fn)`, `state`.
- Statics: `stateText(state)`, `lockView(state)` (the section's `lock` object), `auditRow(entry, index)` (the audit row's view model), `EMPTY_LOCK_FORM`, `EMPTY_UNLOCK`.
