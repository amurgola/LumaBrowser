# setup-ui.js (ssh entry)

`extensions/ssh/setup-ui.js`, `extensions/ssh/setup-ui.css`

The "SSH" Setup-tab entry, loaded as a module: registers `{ id: 'ssh', label: 'SSH', mount }`
with `window.LumaSetupExt`, mounting [SshConnectionsTab](ui/SshConnectionsTab.md); logs
"[ssh] LumaSetupExt not present" without the host. The manifest's `setupTab.assets` lists the
`ui/` modules and the stylesheet for the asset gate.

`setup-ui.css` is on tokens.css per the [design system](../../ui/DesignSystem.md): the shared
`.luma-*` components draw the card, badge, chip, form and buttons; only the target line
(`.ssh-target`), the host key line (`.ssh-hostkey`), the error line (`.ssh-err-line`) and the
sign-in field group (`.ssh-signin-fields`) are its own.
