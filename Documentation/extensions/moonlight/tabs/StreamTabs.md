# StreamTabs

`extensions/moonlight/tabs/StreamTabs.js`

Shows a host in a browser tab, at most one tab per host. The tab is an ordinary one on the relay's stream page, so it can be kept and comes back after a restart.

## Methods

- `new StreamTabs({ browser, relay, settings, page })`: core's browser service, [Relay](../relay/Relay.md), [MoonlightSettings](../settings/MoonlightSettings.md) and [StreamPage](StreamPage.md).
- `open(host, app, { show })` -> `{ tabId, url }`. A tab the host already has is used again, and moved to the new address when it shows another app or was made with other picture settings. `show` (on by default) brings it to the front. The user makes it a kept tab the way any tab is kept. It does not wait for the picture.
- `tabOf(hostId)` -> the id of the host's tab, or `null`.
- `streams()` -> `[{ tabId, hostId, appId, url }]`: the open stream tabs, found by their address ([StreamUrl](StreamUrl.md)).
- `close(hostId)` -> whether the host had a tab.
- `reconnectAll()`: signs every stream tab in again and reloads it. It runs after each relay start: the relay's sessions are new then, and tabs restored before it was up never loaded.

## Signing a tab in

A tab is first sent to a small page of the relay, given the session cookie of the add-on's account by script, and only then sent to the stream page. So neither the user nor an agent meets the relay's sign-in form. Every tab loaded this way is then watched until it shows a picture, so one that comes up blank is started again even when nobody waits for it.
