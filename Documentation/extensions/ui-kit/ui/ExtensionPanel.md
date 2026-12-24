# ExtensionPanel

`extensions/ui-kit/ui/ExtensionPanel.js`

`ExtensionPanel.open(extensionId, panel)` shows an extension's side panel from its settings page: hides Settings
([ShellHooks](../../../core/shell/ui/settings/ShellHooks.md)`.hideSettingsModal`), then presses the extension's
toolbar button unless `panel` already shows.
