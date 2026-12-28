# ExtensionHost

`app/services/ExtensionHost.js`

Builds the [ExtensionManager](../../core/shell/ExtensionManager.md) and the
coreServices map extensions receive as `context.sharedServices`.

## Methods

- `new ExtensionHost(ctx)`; `build()` installs the
  [AddonModuleResolver](../../core/shell/extensions/AddonModuleResolver.md) for
  `<dataDir>/extensions`, then adds `extensionManager` over `<root>/extensions` and
  `<dataDir>/extensions`, with the IPC bridge, REST gateway and MCP aggregator.
- `ExtensionHost.coreServices(services)` returns `{ database, llm, browser: null,
  identity, chromeExtensions, adblocker, networkWatcherService,
  networkInterceptor, activityLog, ttsServer, sttServer, apiSecurity, authUsageLog, siteSetup, textEditor, dashboard, sharingHost }`.
  `sharingHost` is the SharingHostService, read live because SharingServices builds it later; `context.auth` mounts an add-on's sign-in pages on it and asks it for sessions ([AuthSurface](../../core/shell/extensions/AuthSurface.md)).
  `textEditor` is the [EditorService](../../core/text-editor/EditorService.md), which `context.textEditor.capabilities()` reads ([TextEditorSurface](../../core/shell/extensions/TextEditorSurface.md)); it is `null` before the gateway services exist.
  `siteSetup` is the [SiteSetupService](../../core/site-setup/SiteSetupService.md), which
  `context.siteSetup.refresh()` reaches ([SiteSetupSurface](../../core/shell/extensions/SiteSetupSurface.md)).
  `apiSecurity` is the app's single [ApiSecurity](../../core/shell/ApiSecurity.md);
  cdp-driver and selenium-driver check its keys when bound off loopback.
  `authUsageLog` is the [AuthUsageLog](../../core/shared/auth/AuthUsageLog.md), which
  `context.auth.recordUsage()` and `usageLevel()` reach ([AuthSurface](../../core/shell/extensions/AuthSurface.md)). `browser` is filled
  in by [WindowServices](../browser/WindowServices.md) once the window exists.
  `dashboard` is a getter that reads the
  [DashboardService](../../core/dashboard/DashboardService.md) live (it is built
  later, by GatewayServices), or null; extensions use `ensureTab({ activate })`
  to open the Dashboard tab.
