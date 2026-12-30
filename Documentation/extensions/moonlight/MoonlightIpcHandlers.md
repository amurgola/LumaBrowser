# MoonlightIpcHandlers

`extensions/moonlight/MoonlightIpcHandlers.js`

Controller for the settings tab's calls (`ext.moonlight.*`).

## Methods

- `MoonlightIpcHandlers.register(ipc, { control, hosts })`: registers the channels below on the extension's scoped IPC bridge. Each answers `{ success: true, data }` or `{ success: false, error }`.

## Channels

- To [MoonlightControl](MoonlightControl.md): `overview(options)`, `install`, `saveSettings(patch)`, `removeHost(hostId)`, `open(hostId, appId)`, `openPinPage(hostId)`.
- To [HostDirectory](hosts/HostDirectory.md): `addHost(address)`, `pair(hostId)`, `wake(hostId)`.
