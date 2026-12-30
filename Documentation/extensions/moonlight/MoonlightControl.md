# MoonlightControl

`extensions/moonlight/MoonlightControl.js`

What the Moonlight settings tab does that takes more than one service: the overview it draws, installing the relay and starting it, saving settings, and opening a host or its PIN page.

## Methods

- `new MoonlightControl({ relay, hosts, tabs, settings, browser })`: [Relay](relay/Relay.md), [HostDirectory](hosts/HostDirectory.md), [StreamTabs](tabs/StreamTabs.md), [MoonlightSettings](settings/MoonlightSettings.md) and core's browser service.
- `overview({ refresh })` -> `{ relay, settings, hosts, checking }`: the relay's status, the stored settings and the hosts. `refresh` asks the hosts how they are instead of only answering what is known. The host list is empty while the relay is not installed or will not start; `relay.error` then carries the reason.
- `install()`: downloads the relay, then starts it so the tab can list hosts at once.
- `saveSettings(patch)` -> the settings after the save. A changed port stops a running relay, which starts again on the new port at its next use.
- `removeHost(hostId)`: closes the host's tab, then removes the host from the relay.
- `openHost(hostId, appId)` -> `{ tabId, url }`: asks the host for its current apps and opens the app in a tab brought to the front. Without `appId` it is the host's desktop.
- `openPinPage(hostId)`: opens the host's own web page where the PIN of a pairing under way is entered. Throws `<name> is not being paired.` when there is none.
