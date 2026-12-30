# FoundationServices

`app/services/FoundationServices.js`

Builds the services everything else leans on, over the one settings database.

## Methods

- `new FoundationServices(ctx)`; `build()` adds to `ctx.services`:
  - `historyService`, `bookmarkService` (over the db), `vaultService`
    ([VaultService](../../core/vault/VaultService.md), the password manager), `faviconCache` at
    `<userData>/favicons.json`;
  - `browsingDataClearer` ([BrowsingDataClearer](../../core/browser-data/BrowsingDataClearer.md)) and `clearOnExit`
    ([ClearOnExit](../../core/browser-data/ClearOnExit.md)) over it;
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
  - `apiAccessNarrowed`: [OpenAccessMigration](../../core/shell/api-security/OpenAccessMigration.md)
    runs over the stored policy before it is read (true on the launch it changed something);
  - `activityLogService` over its own `<dataDir>/activity-log.db`, with the
    callers `core.browser`, `core.llm`, `core.shell` registered;
  - `authVerifiers`, `apiSecurity` and `authUsageLog` (see Authentication).

## Authentication

`_buildAuthentication()` runs after the activity log is built, because the usage log writes to it:

- `authVerifiers` is `AuthVerifierRegistry.shared` ([AuthVerifierRegistry](../../core/shared/auth/AuthVerifierRegistry.md)),
  the one verifier list of the API, Network Sharing, the remote MCP endpoint and extensions;
- `apiSecurity` ([ApiSecurity](../../core/shell/ApiSecurity.md)) is built over the db with that registry and registers
  its two verifiers in it;
- `authUsageLog` ([AuthUsageLog](../../core/shared/auth/AuthUsageLog.md)) is built over the db (the usage level), a
  [UsageStore](../../core/network-sharing/UsageStore.md) and `activityLogService`, and follows the registry's
  verifications, which it logs at the Verbose level only.

`httpAuthPrompts` ([HttpAuthPrompts](../../core/browser/http-auth/HttpAuthPrompts.md)) is built over the vault's logins
with the browser data.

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
