# SettingsIpcHandlers

`core/shell/SettingsIpcHandlers.js`

IPC controller for `core.settings.*`. It routes only; the work is in the
classes under [core/shell/settings/](settings/). Replies are raw values (not
enveloped), the shapes the renderer has always read.

## Methods

- `new SettingsIpcHandlers({ db, restGateway, mcpAggregator, apiSecurity,
  mainWindowGetter, rootDir, onSetupFinalized?, cliShim?, idePlugin?, vscodeExtension?, windhawkMods? })`.
- `register()` registers the 60 channels below.

## Channels

| Channels | Routes to |
|---|---|
| `cliShim.status/install/uninstall` | [OptionalServiceCall](settings/OptionalServiceCall.md) over [CliShim](CliShim.md) |
| `idePlugin.status/install(ids)/uninstall(ids)/setAutoInstall(enabled)` | OptionalServiceCall over [IdePluginInstaller](IdePluginInstaller.md), ids via `ideIds`; `setAutoInstall(true)` also installs everywhere now |
| `vscodeExtension.status/install(ids)/uninstall(ids)` | OptionalServiceCall over [VscodeExtensionInstaller](VscodeExtensionInstaller.md) |
| `windhawkMods.status/install(ids)/uninstall(ids)` | OptionalServiceCall over [WindhawkModInstaller](WindhawkModInstaller.md); install and uninstall show one UAC prompt |
| `getApiPort`, `getEffectiveApiPort`, `getApiStatus`, `setApiPort`, `get/setApiEnabled`, `get/setMcpEnabled` | [ApiServerSettings](settings/ApiServerSettings.md) |
| `getPersona`, `setPersona` | [OnboardingPersona](settings/OnboardingPersona.md) |
| `get/setAutoCheckUpdates`, `get/setDnsProvider`, `get/setShowBookmarksBar`, `get/setRecentTabSwitching` | [AppPreferences](settings/AppPreferences.md) |
| `getGuide(type)` | [SettingsGuides](settings/SettingsGuides.md) |
| `get/setRunOnStartup`, `getStartupConfig`, `setStartHidden`, `setRestoreTabs` | [StartupSettings](settings/StartupSettings.md) (`forApp`: the autostart entry on Linux) |
| `relaunch` | `app.relaunch()` then `app.exit(0)`; the "Restart now" link |
| `exportMcpConfig` | [McpServerEntry](settings/McpServerEntry.md) with a save dialog (`luma-mcp-config.json`) |
| `harness.list/connect(id)/disconnect(id)/writeSkills` | [AgentHarnessSettings](settings/AgentHarnessSettings.md) |
| `get/setSetupComplete`, `resetSetupComplete`, `setDisabledExtensions`, `setWebhookUrl` | [SetupCompletion](settings/SetupCompletion.md) |
| `testWebhook(url)` | [WebhookTester](settings/WebhookTester.md) |
| `getAvailableEndpoints`, `setEndpointConfig` | [EndpointSettings](settings/EndpointSettings.md) |
| `apiSecurity.get/revealKey/setNetworkMode/setWhitelist/setRequireApiKey/createKey/updateKeyLabel/refreshKey/deleteKey` | [ApiSecuritySettings](settings/ApiSecuritySettings.md) |
