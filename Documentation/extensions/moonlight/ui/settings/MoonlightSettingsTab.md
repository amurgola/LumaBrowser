# MoonlightSettingsTab

`extensions/moonlight/ui/settings/MoonlightSettingsTab.js`

The Moonlight settings tab: the relay (called "the helper" here) with its Install button, the computers with their buttons, a field to add one, and the add-on's settings. It is a ResonantView bound over `SETTINGS_HTML`, the markup the tab is registered with.

## Methods

- `activate(context)`: registers a settings tab of its own (`placement: 'tab'`, since computers are added and opened from here, which is more than a setting), binds the view, reads the overview and shows it. It is read again whenever the tab is opened, and every 1.5 s while hosts are being asked, a pairing waits or the relay downloads.
- `deactivate()`: stops the refresh timer.
- `MoonlightSettingsTab.relayLine(relay)`: the line about the helper: what it is before it is installed (its licence, where it comes from, its size), the download's progress, the address it runs on, or why it did not start.

Every setting saves as it changes (`saveSettings` with all of them, the changed field's own value included). A picture size, frame rate or port field the user is in keeps its value when the overview is read again. The computer buttons (`hostAction`, drawn by [HostRows](HostRows.md)) call the channel of the same name. The status line says what is running, or the error (`luma-form-err`).

## Elements

`#ext-moonlight-relay`, `#ext-moonlight-install`, `#ext-moonlight-hosts`, `#ext-moonlight-address`, `#ext-moonlight-add` (disabled until the relay is installed), `#ext-moonlight-status`, and one field per setting: `#ext-moonlight-resolution`, `frameRate`, `bitrateKbps`, `agentAccess`, `autoStart`, `port`.

## IPC

`ext.moonlight.overview({ refresh })`, `install`, `saveSettings(patch)`, `addHost(address)`, `pair(hostId)`, `openPinPage(hostId)`, `open(hostId, appId)`, `wake(hostId)`, `removeHost(hostId)` ([MoonlightIpcHandlers](../../MoonlightIpcHandlers.md)).
