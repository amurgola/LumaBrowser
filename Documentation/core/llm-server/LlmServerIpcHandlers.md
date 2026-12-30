# LlmServerIpcHandlers

`core/llm-server/LlmServerIpcHandlers.js`

IPC controller for the LLM server and the chat (`core.llmServer.*`, plus
`core.debug.getLogs`). Routes only; the work lives in the services under
[ipc/](ipc/), the [chat router](chat/UnifiedChatRouter.md) and
[LLMServerService](LLMServerService.md).

## Methods

- `LlmServerIpcHandlers.register(llmServerService, deps)` builds the
  [UnifiedChatRouter](chat/UnifiedChatRouter.md) (which publishes itself as
  `global.__lumaChatRouter`), wires [LlmServerBroadcast](ipc/LlmServerBroadcast.md)
  and [LlmAvailability](ipc/LlmAvailability.md) to the supervisor, registers the
  199 channels below on `ipcMain` (197 without `deps.artifactDataStore`) and
  returns `{ router, conversationDeletion }` (the cascading [ConversationDeletion](ipc/ConversationDeletion.md),
  which CoreIpcRegistrar hands to Network Sharing's conversation mirror).
- `deps` is what main.js passes, wrapped in [LlmIpcDeps](ipc/LlmIpcDeps.md):
  `db`, `getAgentDeps`, `artifactDataStore`, `artifactTaskStore`,
  `scheduledTaskStore`, `scheduledTaskScheduler`, `emitSchedTasksEvent`,
  `triggerStore`, `triggerRunner`, `fileWatchManager`, `notificationSource`,
  `triggerSecrets`, `emitTriggersEvent`, `getHookBaseUrls`, `imageServerService`,
  `musicServerService`, `dashboardService`, `liveApi`, `siteSetupService`. All optional.
- At the end, `_registerSiteSetup(svc, { browser, downloader })` registers the Hugging Face page offer
  ([HfModelSiteSetup](site-setup/HfModelSiteSetup.md)) with `SiteSetupRegistry.shared` (replacing any earlier
  registration of its id), and the model downloader's `onActiveChange` calls `siteSetupService.refreshAll()`, so
  an island hides while the same file downloads from the modal and returns if it is canceled.

Every handler is `IpcEnvelope.enveloped` (`{ success: true, ... }`, or
`{ success: false, error, ...fields }` on a throw; a result that already has
`success` passes through) except these raw ones, which renderers read bare
(several negate them): `getEnabled`, `getOpenTabOnLoad`, `getTraceCalls`,
`getDefaults`, `getServerStatus`, `chat.takeIntent`, `consumePendingSetupExpand`, `consumePendingSetupModel`,
`liveApi.fetch`, `liveApi.openTab`, `liveApi.extCall`, `getUiMode`, `setUiMode`,
`getSidebarCollapsed`, `setSidebarCollapsed`, `getLastModelRef`, `setLastModelRef`.

A few replies also carry fields on failure so the renderer can render without
a check: `getModelCaps` `{ caps: null }`, `getPeerGpus` `{ peers: [], active: false }`,
`getFitResults` `{ results: {} }`, `getLocalModelOptions`
`{ models: [] }`, `listGpuProcesses` `{ available: false, cards: [] }`, `schedTasks.list` `{ tasks: [] }`, `schedTasks.runs` `{ runs: [] }`,
`chat.listModes` `{ modes: [] }`, `chat.agentTools` `{ groups: [], disabled: [] }`,
`chat.getApprovalPolicy` `{ policy: 'auto' }`, `setup.listTabs` `{ tabs: [] }`.

| Channel(s) | Routed to |
|---|---|
| `getEnabled`, `setEnabled`, `getOpenTabOnLoad`, `setOpenTabOnLoad` | the service |
| `getTraceCalls`, `setTraceCalls`, `clearTraces` | [TraceCallsSetting](ipc/TraceCallsSetting.md) |
| `getDiagnostics`, `resetNvidiaSmiPathHint` | [LlmDiagnosticsView](ipc/LlmDiagnosticsView.md) |
| `getVramPressure`, `dismissVramPressure`, `getUnloadOnVramPressure`, `setUnloadOnVramPressure`, `getVramWarning`, `setVramWarning`, `getGpuHeadroom`, `setGpuHeadroom`, `dismissNvidiaSmiPathHint` | the service (`{ state }`, `{ dismissed }`, `{ enabled }`, `{ bytes }`) |
| `addNvidiaSmiToPath`, `recoverDisplayDevice`, `setPcieAspmOff` | [SystemDiagnostics](SystemDiagnostics.md) |
| `getModelsView`, `setModelsDir`, `getStorageInfo`, `setModelDrafter`, `deleteModel` | [LlmModelsView](ipc/LlmModelsView.md) (`setModelDrafter` is `setDrafter({ key, choice })`; `deleteModel` is `deleteModel(key)`, which deletes an installed model's files) |
| `getModelDisplayNames`, `setModelDisplayName` | `{ names }` from the service |
| `getPreflight` | `Preflight.collectIssues` (image server from deps or the global; `llmService` from deps for the slot checks; `global.__lumaAgentManager` for the agent checks) |
| `checkSystemLibraries` | [SystemLibrariesCheck](ipc/SystemLibrariesCheck.md) |
| `getDriverInstallPlan`, `installDrivers` | [IntelDriverInstall](ipc/IntelDriverInstall.md) |
| `scanExistingLibraries`, `importExistingModel` | [ExistingLlmModels](ipc/ExistingLlmModels.md) |
| `pickModelsDir`, `pickDirectory` | `PathPicker.pick` -> `{ canceled }` or `{ canceled: false, dir }` |
| `getFrameworksView`, `setActiveBuild`, `setFormatFramework`, `setModelFramework`, `setFrameworkOption` | [LlmFrameworks](ipc/LlmFrameworks.md); the setters resolve `{ view, serverStopped }` |
| `getRuntimesView`, `checkRuntimeUpdates`, `getRuntimePrerelease`, `pickRuntimeBinary`, `registerRuntimeBinary`, `locateRuntime`, `installRuntime`, `uninstallRuntime` | [LlmRuntimeSetup](ipc/LlmRuntimeSetup.md); install progress on `core.llmServer.runtimeEvent` `{ id, type, payload }` |
| `getDefaults`, `getAutoUnloadMs`, `setAutoUnloadMs`, `getRamPinStatus`, `getGroupRouterStatus` | the service (`{ ms }`, `{ status }`) |
| `resolveRamPinBlocker` | `svc.ramPin.resolveBlocker()`: runs the host's fix for a pin the locked-memory limit refused (2026-12-28, 203 channels) |
| `setDefaults` | [LlmDefaultsUpdater](ipc/LlmDefaultsUpdater.md) |
| `getState` | [LlmAvailability](ipc/LlmAvailability.md) `safeState` |
| `getServerStatus`, `getModelCaps`, `stopServer` | the service and its supervisor |
| `getPeerGpus` | [PeerGpuView](ipc/PeerGpuView.md) |
| `startServer` | `ServerLauncher.shared.resolveAndStart(service)` |
| `getLocalModelOptions` | [LocalModelOptions](ipc/LocalModelOptions.md) |
| `listGpuProcesses`, `endGpuProcess(pid)` | [GpuProcessService](diagnostics/GpuProcessService.md) (the app's own pids from `app.getAppMetrics()`) |
| `runFitTest`, `cancelFitTest`, `getFitTestStatus` | [FitTestSession](ipc/FitTestSession.md); events on `core.llmServer.fitTestEvent` `{ type, payload }` |
| `getFitResults` | `{ results }` from the service |
| `chat`, `chatAbort` | [QuickChat](ipc/QuickChat.md) (`chatAbort` also aborts the router) |
| `chat2` | [ChatTurnRequest](ipc/ChatTurnRequest.md) |
| `chat.complete`, `chat.completeStream`, `chat.completeAbort` | [SideCompletions](ipc/SideCompletions.md) |
| `chat.takeoverRespond`, `chat.approvalRespond`, `listModels`, `chat.previewSystemPrompt`, `conv.autotitle`, `chat.agentTools`, `chat.setGlobalToolEnabled` | the router (`listModels` first awaits the service's `freshInstalledChatModels()`; a failed scan lists the last known; `conv.autotitle` joins the title job the finished turn already started) |

`_registerConversations` also wires `LlmServerBroadcast.relayConversationChanges(router.chatStore)`: every ChatStore write is pushed, gathered, on `core.llmServer.conv.changed` (a push channel, not an invoke).
| `modelSettings.get(ref)`, `modelSettings.setModel(ref, payload)`, `modelSettings.saveProfile(input)`, `modelSettings.deleteProfile(id)` | the service's [ModelSettings](service/ModelSettings.md): `{ view }`, `{ view }`, `{ profile }`, `{ deleted }` (the Tune panel) |
| `modelSettings.detect(ref)` | [ModelCardSettingsApplier](service/ModelCardSettingsApplier.md) `detect`: reads a downloaded model's card again (plainly, then with the [ModelCardReader](models/ModelCardReader.md)) and fills in what it recommends: `{ found, applied, kept, source, repoId }` (the picker's "Detect settings") |
| `core.debug.getLogs` | [DebugLogsView](ipc/DebugLogsView.md) |
| `schedTasks.*` | [ScheduledTaskActions](ipc/ScheduledTaskActions.md) |
| `triggers.*` | [TriggerActions](ipc/TriggerActions.md) ([TriggerDetails](ipc/TriggerDetails.md) for `get`) |
| `conv.reacting(id)` | `{ success, reacting }` from the router's `isReacting` ([ModeReaction](chat/router/ModeReaction.md)); a page opened mid-reaction holds its composer ([ReactionHold](ui/js/chat/modes/ReactionHold.md)) |
| `conv.*` except delete, deleteMany, clearBackground, the background retention pair, export, autotitle, artifacts and reacting | [ConversationActions](ipc/ConversationActions.md) |
| `conv.clearBackground` (`{ deleted, failed }`, the sidebar's Clear on the background conversations row); registering it also starts the hourly clean-up (`watch()`) | [BackgroundConversationCleanup](ipc/BackgroundConversationCleanup.md) |
| `conv.getBackgroundRetention`, `conv.setBackgroundRetention(hours)` (`{ hours }`) | [BackgroundRetentionSetting](ipc/BackgroundRetentionSetting.md) |
| `conv.delete`, `conv.deleteMany(ids)` (`{ deleted, failed }`, the sidebar's "Delete group" in one call) | [ConversationDeletion](ipc/ConversationDeletion.md) |
| `conv.export` | [ConversationExporter](ipc/ConversationExporter.md) |
| `chat.wipeAll` | [ChatDataReset](ipc/ChatDataReset.md) |
| `chat.listModes` | `ChatModeRegistry.shared.list()`; registering it also wires `LlmServerBroadcast.relayModes`, so a mode added or removed later reaches every page as a `modes-changed` server event |
| `chat.getApprovalPolicy`, `chat.setApprovalPolicy` | [ApprovalPolicySetting](ipc/ApprovalPolicySetting.md) |
| `chat.readWorkspaceFile` | [WorkspaceFileViewer](ipc/WorkspaceFileViewer.md) |
| `chat.workspace.*` (9) | [WorkspaceFileIpcHandlers](chat/workspace/WorkspaceFileIpcHandlers.md) over one [WorkspaceFiles](chat/WorkspaceFiles.md) and a [WorkspaceSearch](chat/workspace/WorkspaceSearch.md) (`files`, `search`: quick open and find in files, 2026-12-23) |
| `startModeIntent`, `chat.takeIntent` | [ChatModeIntent](ipc/ChatModeIntent.md) |
| `setup.listTabs`, `setup.invoke` | [SetupTabActions](ipc/SetupTabActions.md) |
| `conv.artifacts`, `artifact.*` | [ArtifactActions](ipc/ArtifactActions.md) |
| `artifactData.all`, `artifactData.mutate` | `deps.artifactDataStore` (registered only with one); changes relayed by [LlmServerBroadcast](ipc/LlmServerBroadcast.md) |
| `liveApi.fetch`, `liveApi.openTab`, `liveApi.extCall` | `deps.liveApi`, else a new [LiveApi](chat/LiveApi.md) |
| `chat.pickAttachment`, `chat.readAttachments` | [ChatAttachments](ipc/ChatAttachments.md) |
| `pageContext.listTabs` (`{ tabs: [] }` on failure), `pageContext.readTab` | [PageContextActions](ipc/PageContextActions.md) |
| `docsSource.status` (`{ available: false }` on failure or without the index) | the `docsKnowledgeBase` dep's `status()` ([DocsKnowledgeBase](../rag/DocsKnowledgeBase.md)); the same dep reaches the router as `getDocsKnowledgeBase`, and the `memoryService` dep as `getMemoryService` |
| `modelCatalog` | `{ models: CuratedModelCatalog.listCatalog() }` |
| `modelCatalogLive`, `searchModels`, `expandModelRepo`, `getModelReadme` | [HfRepoBrowser](ipc/HfRepoBrowser.md) |
| `getWizardHardware`, `recommendModel` | [ModelWizard](ipc/ModelWizard.md) |
| `planAutoSetup` | [AutoSetupPlan](ipc/AutoSetupPlan.md) |
| `openChat`, `openSetup`, `consumePendingSetupExpand`, `consumePendingSetupModel` | the service |
| `cancelModelDownload`, `pauseModelDownload` | [LlmDownloadSlot](ipc/LlmDownloadSlot.md) |
| `downloadModel` | [ModelFileDownloader](ipc/ModelFileDownloader.md); events on `core.llmServer.modelEvent` `{ type, payload }` |
| `downloadDrafter` | [DrafterInstaller](ipc/DrafterInstaller.md); events on `core.llmServer.modelEvent` with `kind: 'drafter'` |
| `addonModelCatalog`, `setupAddonModel`, `cancelAddonSetup` | [AddonModelInstaller](ipc/AddonModelInstaller.md); events on `core.llmServer.addonEvent` `{ id, type, payload }` |
| `getUiMode`, `setUiMode`, `getSidebarCollapsed`, `setSidebarCollapsed`, `getLastModelRef`, `setLastModelRef` | the service (raw) |

Chat events (`chat`, `chat2`, `chat.completeStream`) go to the calling renderer
on `core.llmServer.chatEvent` `{ requestId, type, payload }`. Every progress
stream uses `SenderStream`, which skips a destroyed renderer.

## Downloads list (2026-12-23)

`downloadModel` starts through the app's downloads list: `_registerDownloads` registers the language models' channel ([LlmModelDownloads](ipc/LlmModelDownloads.md)) and runs the download through it, so the list knows the request and can resume it.

## Changes (2026-11-09, helper model)

`getHelperModelStatus` -> `{ status: svc.helperModel.getStatus() }` (185 channels). `convJobs.list` and `convJobs.cancel` (the background jobs a conversation is waiting on, see [ConversationJobs](chat/jobs/ConversationJobs.md)) bring it to 187. The Model Testing move (2026-11-18) took the five `*Gambit*` channels out (182), and the low-VRAM warning switch's `getVramWarning` and `setVramWarning` (`{ enabled }`) bring it to 184.

## Changes (2026-11-19, background tasks)

`convJobs.followTurn(requestId)` brings it to 185: a chat page asks for the stream of a
turn the app announced (a `turn` event on the conversation-jobs channel) and gets
[HostTurnFollowers](ipc/HostTurnFollowers.md)`.follow` with a `SenderStream` on the chat
event channel under that request id (`{ success: false }` when the turn has already
started). `_registerBackgroundTasks(router, tasks?)`, called at the end of
`_registerConversationJobs`, wires the rest: a [ChatIdleWait](chat/tasks/ChatIdleWait.md)
over the router, given to [BackgroundTasks](chat/tasks/BackgroundTasks.md)`.shared` as
`useChatIdle` (a render waits for the reply in flight to end), and a
[BackgroundTaskWake](chat/tasks/BackgroundTaskWake.md) watching it, which starts a
[BackgroundTaskTurn](chat/tasks/BackgroundTaskTurn.md) announced through
`LlmServerBroadcast.hostTurnStarting`. Since 2026-11-28 a
[BackgroundTaskDisplay](chat/tasks/BackgroundTaskDisplay.md) watches it first (over the
router's chat store), storing what each task made on its reply as the task ends and
telling the pages through `LlmServerBroadcast.backgroundTaskShown`. No channel was added:
the `shown` event rides the existing conversation-jobs channel.

## Installed marks in the model search (2026-12-24)

The [HfRepoBrowser](ipc/HfRepoBrowser.md) behind `searchModels` and `expandModelRepo` is built with an
[InstalledHubModels](ipc/InstalledHubModels.md) over the service, so search rows carry `installed` and quants
`installedPath`. `searchModels` also takes `days`. No channel was added.
