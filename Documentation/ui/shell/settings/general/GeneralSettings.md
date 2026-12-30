# GeneralSettings

`ui/shell/settings/general/GeneralSettings.js`

The rows of General, Privacy & permissions, Editors & agents and API & MCP that have no panel of their own, and the fold groups those tabs use ([FoldGroups](FoldGroups.md), installed here): composes the parts below (three IdeInstallerList instances: JetBrains, VS Code, Windhawk), the application switches, DNS, MCP export, guides and endpoint lists; values reload on `settings:open`, and the Startup switches also on `settings:login-launch-changed` (the always-on wake word of [BrowserDataSettings](../BrowserDataSettings.md) registers the login launch too).

Its own rows are four [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md)s made without markup, one per `index.html` section (`SECTIONS`), so none holds another part's view: `gsSecStartup` (run on startup, start hidden, restore tabs; the start-hidden row shows while run on startup is on, `res-display`), `gsSecProtection` (ad blocker, the [AdblockFilterRows](AdblockFilterRows.md) variables, template and handlers, DNS select), `gsSecApiServer` (the [ApiPortSetting](ApiPortSetting.md) variables and handlers, the [RestartNotes](RestartNotes.md) variables and handler, the REST and MCP switches, Export MCP config) and `gsSecGuides` (the two guide buttons). Every control is bound two-way to a view variable; a switch saves through [BoundSave](BoundSave.md) and goes back when main refuses it; a refused DNS provider is read back from main.

Its parts include [TelemetrySwitch](TelemetrySwitch.md) and [PromptApiSwitch](PromptApiSwitch.md) (Privacy & permissions, "Local model for web pages"), [CliShimSwitch](CliShimSwitch.md), [TerminalSettingsRows](TerminalSettingsRows.md), [FilesAgentSwitch](FilesAgentSwitch.md) (Editors & agents, "Files"), [LlmServerSettings](LlmServerSettings.md), [EndpointToolsPanel](EndpointToolsPanel.md) and [GuideViewer](GuideViewer.md), all installed in `install()` and reloaded in `load()`.

## Methods

- `install()` -> false when the markup is missing.
- `load()`.

## Globals

Reads `window.electronAPI` settings methods, `window.ipcBridge`.
