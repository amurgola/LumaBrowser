# SharingServices

`app/services/SharingServices.js`

Builds Network Sharing.

## Methods

- `new SharingServices(ctx)`; `build()` adds:
  - `sharingNotices` ([SharingNotices](../sharing/SharingNotices.md));
  - `sharingHostService` with the gateway port, the LLM and image servers, the
    voice servers (`{ stt, tts }`), the new-client notifier, the MCP catalog,
    `verifiers` (the shared [AuthVerifierRegistry](../../core/shared/auth/AuthVerifierRegistry.md),
    `services.authVerifiers`, which already holds the core API keys, so a key may
    stand in for a pairing token) and `usageLog` (`services.authUsageLog`,
    [AuthUsageLog](../../core/shared/auth/AuthUsageLog.md)); both come from
    [FoundationServices](FoundationServices.md);
  - `sharingWebServer` (the PWA backend, with the `/hooks` router),
    `sharingTlsServer`, `rpcLendingService` (published `__lumaRpcLending`), each
    attached to the host;
  - `sharingClientService`, whose resource changes broadcast
    `core.llmServer.serverEvent` `{ type: 'providers-changed', payload: {} }`;
  - the `/sharing` router on the REST gateway (outside `/api`: its own PIN and
    token auth);
  - `sharingPorts` ([SharingPorts](../sharing/SharingPorts.md));
  - publishes `__lumaSharingHostService`, `__lumaSharingClientService`.

Resuming a left-enabled host happens after ready ([SharingResume](../sharing/SharingResume.md)).

## Conversation mirror (2026-11-29)

`_buildConversationMirror()` sets a [RemoteConversations](../../core/network-sharing/host/conversations/RemoteConversations.md) on the host over the chat router's ChatStore, deleting through `services.conversationDeletion` (the desktop cascade, set by [CoreIpcRegistrar](../ipc/CoreIpcRegistrar.md)) or the bare store delete before it exists, and deleting artifacts through `ArtifactActions.delete`.

## Dashboard mirror and alert sources (2026-11-28)

`_buildDashboardMirror()` sets a
[RemoteDashboard](../../core/network-sharing/host/dashboard/RemoteDashboard.md) on the host: its own
`DashboardActions` over the same stores the desktop Dashboard uses (`dashboardService`, `artifactTaskStore`,
`artifactTaskScheduler`, the chat store, the extension manager), `ArtifactActions` over `artifactStore`, the
`artifactDataStore`, the shared `liveApi` and
[DashboardWidgetAssets](../../core/network-sharing/webapp/DashboardWidgetAssets.md). It also builds
`services.sharingAlertSources` ([HostAlertSources](../../core/network-sharing/host/events/HostAlertSources.md))
publishing into the host's event log; HeavyServices attaches it once extensions are active.
