# PairingGate

`core/network-sharing/webapp/public/js/web/PairingGate.js`

The sign-in card in front of the chat: shown only once the gate finds no valid
token, else the real chat surface mounts over the shim. The field takes the host
PIN or a user's access key (the host tells them apart). A 401 anywhere later
drops back to it.

For every entry of the host's `signInOptions` (single sign-on, added by an
extension) the card shows one button under Connect, a link to that page on the
host (`OPTION_ROW`). An entry without a label, or whose `url` is not a path on
this host, is not shown. The page sends the browser to the identity provider and
its callback page sends it back to `/#session=<token>`; on start the gate keeps
that session as its token, takes it out of the address bar and then checks it
like any stored token, so a refused one lands on the card.

When the `signIn` list in the host's `/sharing/info` contains `password` (an
extension added that kind of sign-in), the card also shows a username field, and
the help text and the secret field's placeholder (`PIN, access key or password`)
say so. With a username typed, the secret field is that user's password: it is
masked and asks a phone for the full keyboard; with none, it stays the PIN or
an access key with the number pad.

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
(state `booting`, `gateShown`, `hostName`, `pin`, `username`, `passwordOffered`,
`secretPlaceholder`, `signInHelp`, `busy`, `connectLabel`, `error`); the secret
field is bound to `pin` and the username field to `username`. Connect calls
`connect`, and Enter in either field submits the same way.

## Methods

- `new PairingGate({ api, chatApi, chatMode, doc, win, onMounted })`. `onMounted(root)` runs once the chat has
  mounted into `#chatRoot` ([WebApp](WebApp.md) attaches the [MobileDrawer](MobileDrawer.md) there).
- `start()`: listens for
  `luma-unauthorized`, and starts reading the host's name (default
  `LumaBrowser`) and its kinds of sign-in from `api.info()` without waiting for it. A login link (`?apiKey=<key>`) signs in
  with that key once the name is known, after the key is taken out of the address
  bar with `history.replaceState` (other query parameters and the hash stay);
  otherwise `tryEnter(hostName)`.
- `tryEnter(hostName)`: no token shows the card once the host name is known.
  Otherwise validates with `api.listModels()` (in parallel with the name):
  Unauthorized clears the token and shows
  `Pairing expired. Enter the PIN or your access key again.`; any other failure (network blip)
  or no answer within the wait limit mounts anyway.
- `submitPin()`: trims a PIN or key, but sends a password as typed; an empty
  secret does nothing. Shows `Connecting…` with Connect disabled, calls
  `api.pair(secret)` (a key goes the same way as a PIN) or
  `api.pair(secret, username)`, clears the secret field and mounts; a failure
  shows its message (`Could not connect.`).

Mounting adds `chat-mode` to `<body>` (chat.css hides `[data-cm-overlay]`
popovers otherwise: the agent picker, mode menus, voice popovers), then
`chatMode.mount(#chatRoot, chatApi)` and `show()`; once mounted, re-entering
only calls `show()`. A missing chat shows `Chat UI failed to load. Refresh the page.`
`whenMounted()` resolves once `chatMode.mount` (async) has finished, at once while the card shows; a deep link
opened before that would be replaced by the start page the mount renders last.
`luma-unauthorized` clears the token and shows `Pairing ended. Enter the PIN or your access key again.`
