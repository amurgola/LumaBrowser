# PeerDiscovery

`ui/shell/settings/providers/PeerDiscovery.js`

The poll behind the Add provider form's "Discovered on your network" list: `start()` asks the sharing client to discover and reads the found hosts every 2.5 s, `stop()`, `clear()` (hands `null`), `refresh()`. Each read reaches `onFound(rows)`; `rows(found)` turns hosts into `{ key, name, where, address }`, the address leaving out the default port (`address(addr, port)`). `TEMPLATE` draws one found host (`.gs-discovery-row` with the Use button, `SettingsListTemplates.button`).

## Globals

Reads `window.sharingAPI.startDiscovery`, `getDiscovered`.
