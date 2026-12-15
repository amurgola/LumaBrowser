# FoundationServices

`app/services/FoundationServices.js`

Builds the services everything else leans on, over the one settings database.

## Methods

- `new FoundationServices(ctx)`; `build()` adds to `ctx.services`:
  - `historyService`, `bookmarkService` (over the db), `vaultService`
    ([VaultService](../../core/vault/VaultService.md), the password manager), `faviconCache` at
    `<userData>/favicons.json`;
  - `lmStudioService` ([OpenAICompatibleProvider](../../core/llm-service/providers/OpenAICompatibleProvider.md)),
    `anthropicService`, `llmService` over both, `llmQueueManager` set as its queue;
  - `networkWatcherService`, `networkInterceptor` over it;
  - `machineIdentity` (`LUMA_MACHINE_ID` honoured), `telemetryConsent`
    (`isDev` counts as opted out), `pulseService` over both;
  - `chromeExtensionService`, `adblockerService` (store and engine cache in the data folder),
    `promptApiService` ([PromptApiService](../../core/prompt-api/PromptApiService.md), the
    "Local model for web pages" feature, off unless the user turns it on, and then each site
    asks first through `access: new PromptApiAccess()` ([PromptApiAccess](../../core/prompt-api/PromptApiAccess.md));
    its router is read per request through `ExtensionGlobals.chatRouter()`, and tab sessions are handed to it by
    [SessionSetup](../ready/SessionSetup.md)); `webPushService`
    ([WebPushService](../../core/web-push/WebPushService.md)`.create` over the db, Web Push for the sites in
    tabs; `mayNotify` asks the installed PermissionManager per request, and tab sessions reach it the same way);
  - `apiSecurity`, after [OpenAccessMigration](../../core/shell/api-security/OpenAccessMigration.md)
    ran once over the stored policy (`apiAccessNarrowed` is true on the launch it changed something);
  - `activityLogService` over its own `<dataDir>/activity-log.db`, with the
    callers `core.browser`, `core.llm`, `core.shell` registered.

## Chrome extension bridge

`_buildBrowserAddOns()` creates the `ChromeExtensionService` with a new
[ShimBridge](../../core/chrome-extensions/bridge/ShimBridge.md).

## Vault wiring

`_wireVault()` installs the vault's redactor (VaultRedaction), the approval-card resolver (VaultCallText) and mirrors
the vault audit into the activity log as caller `core.vault` (only when the service supports `forCaller`).

It also installs the key placeholder resolver (`VaultPlaceholders.install` -> `vault.agent.resolveKeys`).

`newTabPage` ([NewTabPage](../../core/browser/newtab/NewTabPage.md)) over the db, history and favicon cache.

## Site setup

`_buildSiteSetup()` adds `siteSetupService` ([SiteSetupService](../../core/site-setup/SiteSetupService.md)) with a
[SiteSetupDismissals](../../core/site-setup/SiteSetupDismissals.md) over the db and a
[SiteSetupModel](../../core/site-setup/SiteSetupModel.md). The chat router is read through
`ExtensionGlobals.chatRouter()` when it is needed (it does not exist yet at this point), and the service registers
the hidden `site-setup` chat mode in `ChatModeRegistry.shared`.
