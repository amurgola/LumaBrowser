# RemoteIpc

`core/network-sharing/webapp/public/js/dashboard/RemoteIpc.js`

The mirrored Dashboard's stand-in for `ipcRenderer`.

## Methods

- `new RemoteIpc({ win })`.
- `invoke(channel, ...args)`: `POST /sharing/dashboard/invoke` with the bearer from
  [PairingToken](../transport/PairingToken.md) (the host takes nothing else on that route; a page opened without
  a stored token gets `401` back as a failed reply). Resolves the host's reply; an HTTP refusal or a
  network failure resolves `{ success: false, error }`. A reply with `openUrl` opens that link on this device
  (`window.open`; in the Android app it leaves for the phone's browser).
- `on(channel, listener)`, `removeListener(channel, listener)`: listeners are called `(null, payload)` as
  `ipcRenderer` calls them. The first `on` opens one `EventSource` on `/sharing/dashboard/events`, which reconnects
  by itself.
