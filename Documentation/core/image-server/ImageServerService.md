# ImageServerService

`core/image-server/ImageServerService.js`

Owns the Image Server core feature: its settings, the three sd-server slot
supervisors (generate, edit, video), the local and remote server selection, RAM
pinning of the default models and the launch of a model on a slot. A facade over
the classes in [service/](service/).

## Construction

`new ImageServerService(settingsDb, { apiSecurity?, getDiagnostics?, ...seams })`

- Throws `ImageServerService requires a SettingsDatabase` without `settingsDb`.
- `getDiagnostics()` should be LLMServerService's cached `ensureDiagnostics`, so
  both sides agree on CUDA without a probe storm. Unwired, it falls back to an
  uncached `SystemDiagnostics.gather({})` (required lazily: it loads Electron).
- Test seams, each with its production default: `appBaseDir`
  (`AppPaths.appBaseDir`), `runtimeDetector` (`ImageRuntimeDetector.shared`),
  `scanner` (new ImageModelsScanner), `vramCoordinator` (`VramCoordinator.shared`),
  `hotswap` (`HotswapCoordinator.shared`), `launchPlanner` (new ImageLaunchPlanner),
  `capabilities` (new [SdServerCapabilities](service/SdServerCapabilities.md)),
  `backendDevices` (new [SdBackendDevices](service/SdBackendDevices.md), handed to the slot placement),
  `liveMemory` (`CudaDeviceProbe.withLiveMemory`), `findFreePort(role, opts)`
  (`VideoRuntimeServer.findFreePort` for the video slot, else
  `ImageRuntimeServer.findFreePort`), `log` (`console.log`).
- Public fields: `settingsDb`, `apiSecurity`, `runtimeServer` (generate),
  `editRuntimeServer`, `videoRuntimeServer` (a VideoRuntimeServer), `ramPin`
  (RamPinService `luma-image-ram-pin`, enabled by the `pinModelRam` default,
  target `ImagePinTarget#resolve(this)` with the service's scanner).
- Every slot gets the persisted idle timeout and is wired to the VRAM
  coordinator (`releaseOnIdle`, `markResidentOnReady`) under its role id.

On construction the service registers its models folder in
[ModelFolderRegistry](../shared/ModelFolderRegistry.md) (kind `'image'`), so the
other model service's scanner never walks into it; the provider reads the
current `getModelsDirConfig().effectivePath`, so a changed setting is seen at
the next scan.

## Methods

Slots:
- `slots()` `[{ role, server, defaultKey }]` for generate (`modelId`), edit
  (`editModelId`) and video (`videoModelId`). Every per-slot fan-out reads it.
- `serverForRole(role)` edit and video map to their slots; anything else is generate.
- `reclaimCard(role)` `hotswap.reclaim(normalized role)`: a ready slot a hotswap
  pool member displaced (it was suspended, so it never stopped) takes its card
  back before a render. Resolves the card when it swapped, else null; never
  rejects. Called by [ImageSlotLauncher](router/ImageSlotLauncher.md).
- `freeCardSharedWithChat(role)` a render ran out of room on a slot launched
  without a VRAM budget: the card [ChatSwapOut](service/ChatSwapOut.md)
  `.sharedCard` names goes to `hotswap.swapOut(role, ['llm'], card)`, so the
  chat model sleeps (or stops) now and takes the card back, stopping the slot,
  on its next request. Resolves the card, or null when they share none; never
  rejects. Called by [ImageCapacityRescue](router/ImageCapacityRescue.md).
- `stopIdleSlotsOnCards(cards = [])` stops every slot that is ready, has no
  render in flight and whose ledger claim names one of the cards (any card when
  the list is empty; a claim that names no card may be on any of them).
  Resolves the roles stopped. Called by
  [DeviceMemoryRelief](../llm-server/chat/router/DeviceMemoryRelief.md) when
  the chat engine had no device memory for a request.
- `releaseRuntime(runtimeId)` stops the slots started from that runtime before an install replaces its folder; resolves the roles stopped.
- `getApiKeyForLaunch()` `{ required, key (first key), keyCount }`; no ApiSecurity is `{ false, null, 0 }`.
- `getAutoUnloadMs()`, `setAutoUnloadMs(ms)` (applied to every slot; 0 disables).
- `getCivitaiSettings()`, `setCivitaiSettings(patch)`: the CivitAI API key and adult-content choice ([ImageServerSettings](service/ImageServerSettings.md)); a saved key is applied to [CivitaiAuth](../shared/download/CivitaiAuth.md) on save and at construction, so it outranks the environment from the first download on.
- `shutdown()` stops every slot, warning per failure. It keeps the RAM pin: chat
  routing calls it mid-session to reclaim VRAM, and the app-quit path unpins.

Settings ([ImageServerSettings](service/ImageServerSettings.md)):
- `isEnabled()`, `setEnabled(enabled)` -> `{ success: true, enabled }`; disabling stops every slot.
- `getDefaultModelsDir()` `<base>/models/image`, `getRuntimesDir()` `<base>/runtimes/image`.
- `getModelsDirConfig()`, `setModelsDir(dir)`, `getDefaults()`, `setDefaults(patch)`.

Runtimes (ManagedRuntimeSettings, cache key `core.imageServer.runtimesViewCache`,
binaries under `core.imageServer.runtimes.<id>.manualBinaryPath`):
- `getManualRuntimeBinary`, `setManualRuntimeBinary`, `getAllManualRuntimeBinaries`,
  `getCachedRuntimesView`, `setCachedRuntimesView`, `invalidateRuntimesCache`,
  `ensureRuntimesView(opts)`.

Server selection ([ImageServerSelection](service/ImageServerSelection.md),
[RemoteImageServerStore](service/RemoteImageServerStore.md)):
- `computeLocalServerEntry(role)`, `getServerConfigs()`, `getActiveServerId(role)`,
  `setActiveServerId(role, id)`, `getActiveServer(role)`, `isRoleReady(role)`.
- `getRemoteServerConfigs()`, `saveRemoteServerConfigs(list)`, `upsertRemoteServer(entry)`,
  `setRemoteServerModel(id, modelId)`, `removeRemoteServer(id)`, `removeServersForPeer(peerId)`.
- `listInstalledModels(kind?)` ([InstalledImageModels](service/InstalledImageModels.md)).

Display names ([ImageModelDisplayNames](service/ImageModelDisplayNames.md)):
`getModelDisplayNames()`, `setModelDisplayName(key, name)`, `resolveModelDisplayName(stem)`.

Per-model tune ([ImageModelTuneStore](service/ImageModelTuneStore.md)): `getModelTune(modelId)`,
`setModelTune(modelId, overrides)`. The launch inputs read it (`tuneOf`), and the installed-model list gets the
renames for its tree placement (`getRenames`).

Launch:
- `startServerResolved(modelIdOverride?, { role? })` runs one
  [ImageSlotLaunch](service/ImageSlotLaunch.md); resolves `{ success, status?, plan?, error? }`.

Statics: `DEFAULT_AUTO_UNLOAD_MS` (15 min), `LOCAL_GENERATE_ID`, `LOCAL_EDIT_ID`,
`RUNTIMES_CACHE_KEY`, `MANUAL_BINARY_PREFIX`, `RAM_PIN_NAME`.

## Why

sd-server is one model per process, so the generation, edit and video models
each get a supervisor, port and GPU, and a resident edit or video model never
evicts the generation model. Hand-written generate+edit lists are how the video
slot went missing from fan-outs before; `slots()` is the one table.
