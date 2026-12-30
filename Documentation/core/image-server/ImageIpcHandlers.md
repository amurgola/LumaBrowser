# ImageIpcHandlers

`core/image-server/ImageIpcHandlers.js`

IPC controller for the image server (`core.imageServer.*`). Routes only; the work
lives in the services under [ipc/](ipc/) and in [ImageRouter](ImageRouter.md).

## Methods

- `ImageIpcHandlers.register(service, { notify, llmService?, civitaiClient?, llmServerService?, siteSetups? })` registers the 63 channels below
  on `ipcMain`, wires [ImageServerBroadcast](ipc/ImageServerBroadcast.md) to
  `service.runtimeServer`, and returns `{ router }` (the ImageRouter the chat agent
  bridge shares, one queue and one abort). `service` is the ImageServerService;
  `llmService` (optional) lets a CivitAI import read the creator's description with
  the local model ([CivitaiDescriptionReader](civitai/CivitaiDescriptionReader.md)),
  wired into the importer's [CivitaiRecipe](civitai/CivitaiRecipe.md) beside a shared
  [CivitaiClient](civitai/CivitaiClient.md). It also registers the civitai.com site setup
  ([CivitaiSiteSetup](civitai/CivitaiSiteSetup.md)) with `siteSetups` (default
  `SiteSetupRegistry.shared`), built on the same browser, importer, LoRA installer and
  download slot as the channels; `llmServerService` lets it open Setup at the new model
  ([ImageSetupFocus](ipc/ImageSetupFocus.md)).

Every handler is `IpcEnvelope.enveloped` (`{ success: true, ... }`, or
`{ success: false, error, ...fields }` on a throw; a service result that already
carries `success` passes through) except the four raw ones, which the renderer
reads as bare values: `getEnabled`, `getDefaults`, `isRoleReady` (false when the
check throws) and `getServerStatus`.

| Channel(s) | Routed to |
|---|---|
| `getEnabled`, `setEnabled` | `service.isEnabled`, `service.setEnabled` |
| `getModelsView`, `setModelsDir`, `setModelKind`, `modelCatalog` | [ImageModelsView](ipc/ImageModelsView.md) |
| `pickModelsDir`, `pickLibraryDir` | `PathPicker.pick` -> `{ canceled }` or `{ canceled: false, dir }` |
| `getModelDisplayNames`, `setModelDisplayName` | `{ names }` from the service |
| `getModelTune`, `setModelTune` | [ImageModelTuneView](ipc/ImageModelTuneView.md) `view`, `save` (`{ view }`) |
| `getRuntimesView`, `checkRuntimeUpdates`, `locateRuntime`, `registerRuntimeBinary`, `installRuntime`, `uninstallRuntime` | [ImageRuntimeSetup](ipc/ImageRuntimeSetup.md); install progress on `core.imageServer.runtimeEvent` `{ id, type, payload }` |
| `getAutoUnloadMs`, `setAutoUnloadMs` | `{ ms }` from the service |
| `setDefaults` | [ImageDefaultsUpdater](ipc/ImageDefaultsUpdater.md) |
| `getRamPinStatus` | `{ status: service.ramPin.getStatus() }` |
| `resolveRamPinBlocker` | `service.ramPin.resolveBlocker()` (`{ success }` or `{ success: false, error }`, 2026-12-28) |
| `getServerConfigs`, `setActiveServer` | [ImageServerConfigs](ipc/ImageServerConfigs.md) |
| `saveRemoteServers`, `removeRemoteServer`, `setRemoteServerModel` | the service (`{ servers }` / its own result) |
| `getServerStatus`, `stopServer` | [ImageSlots](ipc/ImageSlots.md) `status`, `stopAll` (`{ status }`) |
| `startServer` | `service.startServerResolved()` |
| `cancelModelDownload` | [ImageDownloadSlot](ipc/ImageDownloadSlot.md) `cancel` |
| `takeSetupFocus` | [ImageSetupFocus](ipc/ImageSetupFocus.md) `take` (`{ focus }`) |
| `downloadModel` | [CatalogModelInstaller](ipc/CatalogModelInstaller.md) |
| `removeInstalledModel` | [InstalledModelRemover](ipc/InstalledModelRemover.md) |
| `updateModelFile` | [ModelFileUpdater](ipc/ModelFileUpdater.md) |
| `buildInt8Weights({ id })`, `cancelInt8Weights(id)` | [Int8WeightsBuilder](ipc/Int8WeightsBuilder.md) (one instance, shared with ImageModelsView so a running build shows in the view); progress on `core.imageServer.modelEvent` as `int8-start`, `int8-progress`, `int8-end` |
| `removeInt8Weights(id)` | [Int8WeightsRemover](ipc/Int8WeightsRemover.md) |
| `listLoras`, `importLora`, `loraCatalog`, `downloadLora` | [ImageLoraLibrary](ipc/ImageLoraLibrary.md) |
| `importLoraFromCivitai` | [CivitaiLoraInstaller](ipc/CivitaiLoraInstaller.md), over the same library, download slot and CivitAI client |
| `setModelLoras` | [ModelLoraAttacher](ipc/ModelLoraAttacher.md) (a list: any number of LoRAs per model) |
| `getPromptProfiles`, `pickImportFile`, `importModelFromUrl`, `importModelFromRepo`, `importModelFromFile`, `importModelFromCivitai` | [ImageModelImporter](ipc/ImageModelImporter.md) |
| `civitaiSearch`, `civitaiPreview`, `getCivitaiSettings`, `setCivitaiSettings` | [CivitaiBrowser](civitai/CivitaiBrowser.md) (`civitaiClient` is its test seam) |
| `hfImageSearch`, `hfImagePreview` | [HfImageBrowser](hf/HfImageBrowser.md), over the [HfImageResolver](hf/HfImageResolver.md) the importer also installs through |
| `scanExistingLibraries`, `importExistingModel` | [ExistingModelAdopter](ipc/ExistingModelAdopter.md) |
| `generate`, `generateAbort` | [ImageGenerationRequests](ipc/ImageGenerationRequests.md); events on `core.imageServer.imageEvent` `{ requestId, type, payload }` |

Download, import and LoRA progress goes to the calling renderer on
`core.imageServer.modelEvent` `{ type, payload }` through `SenderStream`. All
model, LoRA, import and file-update downloads share one
[ImageDownloadSlot](ipc/ImageDownloadSlot.md).

## Downloads list (2026-12-23)

`downloadModel`, `importModelFromUrl`, `importModelFromRepo`, `importModelFromCivitai`, `downloadLora` and `importLoraFromCivitai` start through the app's downloads list: `_services` registers the image models' channel ([ImageModelDownloads](ipc/ImageModelDownloads.md), `listed`) and each handler runs its operation through it.
