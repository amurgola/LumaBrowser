# PairingGate

`core/network-sharing/webapp/public/js/web/PairingGate.js`

The sign-in card in front of the chat: shown only once the gate finds no valid
token, else the real chat surface mounts over the shim. The field takes the host
PIN or a user's access key (the host tells them apart). A 401 anywhere later
drops back to it.

The page opens on the connecting view (`#boot-view` in `index.html`: the logo on
`--bg-root`, a spinner and `Connecting…` fading in after 600 ms; styled in
`pair.css`), and `#pair-view` starts hidden. The connecting view stays until the
gate has decided: over the chat until `chatMode.mount` has finished, or until the
card shows. So a signed-in launch never shows the card, and nothing half mounted
shows either. At that point the gate calls `window.LumaAndroidPage.ready()` when
the Android app's bridge is there (`PageReadyBridge.kt`, which lifts the app's
native cover).

`WAIT_LIMIT_MS` (5 s), counted from when the gate was built, caps the whole
wait: the token check, the host name and the chat mount. An unreachable host can
leave a request hanging, so once the limit passes the chat mounts and shows
anyway. The chat retries on its own, and a late 401 still drops to the card.

The connecting view and the card are one ResonantJs view over `#pairGate`
(state `booting`, `gateShown`, `hostName`, `pin`, `busy`, `connectLabel`,
`error`); the PIN field is bound to `pin`, Connect and Enter call `connect`.

## Methods

- `new PairingGate({ api, chatApi, chatMode, doc, win, onMounted })`. `onMounted(root)` runs once the chat has
  mounted into `#chatRoot` ([WebApp](WebApp.md) attaches the [MobileDrawer](MobileDrawer.md) there).
- `start()`: listens for
  `luma-unauthorized`, and starts naming the host from `api.info()` (default
  `LumaBrowser`) without waiting for it. A login link (`?apiKey=<key>`) signs in
  with that key once the name is known, after the key is taken out of the address
  bar with `history.replaceState` (other query parameters and the hash stay);
  otherwise `tryEnter(hostName)`.
- `tryEnter(hostName)`: no token shows the card once the host name is known.
  Otherwise validates with `api.listModels()` (in parallel with the name):
  Unauthorized clears the token and shows
  `Pairing expired. Enter the PIN or your access key again.`; any other failure (network blip)
  or no answer within the wait limit mounts anyway.
- `submitPin()`: trims; empty does nothing. Shows `Connecting…` with Connect
  disabled, pairs (a key goes the same way as a PIN), clears the field and
  mounts; a failure shows its message (`Could not connect.`).

Mounting adds `chat-mode` to `<body>` (chat.css hides `[data-cm-overlay]`
popovers otherwise: the agent picker, mode menus, voice popovers), then
`chatMode.mount(#chatRoot, chatApi)` and `show()`; once mounted, re-entering
only calls `show()`. A missing chat shows `Chat UI failed to load. Refresh the page.`
`whenMounted()` resolves once `chatMode.mount` (async) has finished, at once while the card shows; a deep link
opened before that would be replaced by the start page the mount renders last.
`luma-unauthorized` clears the token and shows `Pairing ended. Enter the PIN or your access key again.`
