# TerminalSettingsRows

`ui/shell/settings/general/TerminalSettingsRows.js`

The built-in terminal's rows in Settings > Editors & agents > Terminal: **Default terminal** (`#gsTerminalProfile`,
shells only: an app profile runs inside the default shell) and **Let AI use the terminal** (`#gsTerminalAgent`, off
until the user turns it on). Both autosave through `core.terminal.setSettings`.

Each row is a [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over
its `index.html` row (`#gsTerminalProfileRow`, `#gsTerminalAgentRow`; the `luma` launcher row between them belongs
to [CliShimSwitch](CliShimSwitch.md)). The select is bound to `profile` with its options from `profiles`
(`res-options`); the switch to `agentAccess`, saved through [BoundSave](BoundSave.md) (a refusal puts it back).

## Methods

- `new TerminalSettingsRows({ feedback })`, `install()`, `load()`.
- `TerminalSettingsRows.profileChoices(profiles, chosen)` -> `{ profiles, profile }`: the shells as options and the one shown.
