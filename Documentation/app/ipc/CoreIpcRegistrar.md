# CoreIpcRegistrar

`app/ipc/CoreIpcRegistrar.js`

Registers every core IPC controller once, at boot. Wiring only.

## Methods

- `new CoreIpcRegistrar(ctx, { ipcMain, updateCheck?, debugIpc? })`.
- `register()` returns the routers `{ chat, image, video, music }`. Order:
  1. the update check (`core.app.checkForUpdates`) when given;
  2. [TelemetryIpcHandlers](../../core/telemetry/TelemetryIpcHandlers.md) (an
     opt-out change starts or stops the pulse), [SettingsIpcHandlers](../../core/shell/SettingsIpcHandlers.md)
     (`onSetupFinalized` starts the deferred services), ChromeExtensionIpcHandlers,
     AdblockerIpcHandlers, and [PromptApiIpcHandlers](../../core/prompt-api/PromptApiIpcHandlers.md)
     (`core.promptApi.*`, the "Local model for web pages" switch) when `promptApiService` exists, and
     [WebPushIpcHandlers](../../core/web-push/WebPushIpcHandlers.md) (`web-push:*`, the page's Push API) when
     `webPushService` exists;
  3. `LlmServerIpcHandlers.register(llmServerService, deps)` with the same deps
     as legacy (db, getAgentDeps, the artifact, scheduled-task and trigger
     stores, runners and emitters, getHookBaseUrls, image, music, dashboard,
     liveApi) plus `docsKnowledgeBase` (the shipped documentation index),
     `memoryService` (the user's memory, for chats and agents that have it on) and
     `llmService` (the slot router, for the preflight's slot checks) and
     `siteSetupService` (the model downloader refreshes the site-setup islands when a download starts or ends); its
     router is `global.__lumaChatRouter`, and its `conversationDeletion` is kept as `services.conversationDeletion`
     (Network Sharing's conversation mirror deletes through it);
  4. DashboardIpcHandlers (with `getExtensionManager` for extension widgets), RagIpcHandlers, [MemoryIpcHandlers](../../core/memory/MemoryIpcHandlers.md), BrowserDataIpcHandlers, [BookmarkFileIpc](../../core/browser-data/BookmarkFileIpc.md), [VaultIpcHandlers](../../core/vault/VaultIpcHandlers.md);
  5. `ImageIpcHandlers.register`, `VideoIpcHandlers.register`,
     `MusicIpcHandlers.register` (routers published `__lumaImageRouter`,
     `__lumaVideoRouter`, `__lumaMusicRouter`), WhisperIpcHandlers,
     TtsIpcHandlers, GroundingIpcHandlers;
  6. SharingIpcHandlers (with [SharingPorts](../sharing/SharingPorts.md)),
     LocalApiIpcHandlers, PlacementIpcHandlers,
     `new LabIpcHandlers(() => global.__lumaRpLabService || null)`;
  7. [WindowControlIpc](WindowControlIpc.md), finding the sender's window with
     `BrowserWindow.fromWebContents`;
  8. LlmIpcHandlers and ProviderConfigIpcHandlers;
  9. [ShellIpcHandlers](../../core/shell/ShellIpcHandlers.md) with
     `identity: machineIdentity` and `waitForExtensions` (starts the deferred
     services when setup is complete);
  10. the search palette: a [PaletteService](../../core/palette/PaletteService.md)
     (settings db, tab view manager, LLM service, chat and artifact stores,
     extension list, documentation index, `global.__lumaChatRouter`) published as
     `__lumaPalette` and started, then
     [PaletteIpcHandlers](../../core/palette/PaletteIpcHandlers.md);
  11. [DebugIpc](../debug/DebugIpc.md) when given.
- `CoreIpcRegistrar.applyConsent(consent, pulseService)`.

Registers [HttpAuthIpcHandlers](../../core/browser/http-auth/HttpAuthIpcHandlers.md) (`core.httpAuth.state`,
`core.httpAuth.signIn`, `core.httpAuth.cancel`) over `services.httpAuthPrompts`.
