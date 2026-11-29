# RemoteDashboard

`core/network-sharing/host/dashboard/RemoteDashboard.js`

The host side of the Dashboard for a sharing client. Set on [SharingHostService](../SharingHostService.md) with
`setDashboardBackend()` by `app/services/SharingServices.js`, over its own `DashboardActions` (the same stores the
desktop Dashboard uses), `ArtifactActions`, the `ArtifactDataStore` and the shared `LiveApi`.

## Methods

- `invoke(channel, args)`: decides through [RemoteDashboardPolicy](RemoteDashboardPolicy.md), then answers the
  desktop IPC reply shape: the IpcEnvelope plus, for every `core.dashboard.*` channel, the desktop handlers' own
  failure fields from [DashboardFailureFields](../../../dashboard/DashboardFailureFields.md)`.for(channel)` (one
  table, so the mirror cannot drift from the desktop when a reply gains a field), or the bare result for the raw
  live API channels. The page fetch goes through `LiveApi.fetchPageHeadless` (no browser tab on the host). Arguments are cut to the preload's count. A refusal is `{ ...failure, success: false, error,
  refused: true }`; a redirect is `{ success: true, openUrl }` (plus `result: { success: true }` for extension
  calls). Never rejects.
- `subscribe(listener)`: `{ channel, payload }` for every extension Dashboard event
  (`ext.<id>.dashboard.event`) and live-module data change (`core.llmServer.artifactData.changed`). Scheduled task
  events are not relayed. Returns the unsubscribe.
- `resolveWidgetAsset(relPath)`: through [DashboardWidgetAssets](../../webapp/DashboardWidgetAssets.md).
