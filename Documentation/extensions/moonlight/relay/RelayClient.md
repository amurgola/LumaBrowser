# RelayClient

`extensions/moonlight/relay/RelayClient.js`

Calls the relay's own web API as the add-on's account ([RelayAccount](RelayAccount.md)): signs in, and lists, adds, pairs, wakes and removes hosts.

## Methods

- `new RelayClient({ origin, account, fetch })`: `origin` is a function answering `http://127.0.0.1:<port>`; `fetch` is a test seam.
- `isAnswering()`: true when anything speaking HTTP answers on the port within 2 s.
- `signIn()` -> a new session token. `sessionToken()` -> the current one, signing in when there is none. `forgetSession()` drops it.
- `hosts(onHost)`: calls `onHost` for every host as the relay names it, then again for each once the relay has asked that host how it is.
- `host(hostId)`, `addHost(address, httpPort)` -> the host as the relay describes it. `httpPort` is `null` for the usual one.
- `removeHost(hostId)`, `wake(hostId)`.
- `apps(hostId)` -> `[{ app_id, title }]`.
- `quitApp(hostId)`: ends the app the host is running, and the stream with it.
- `pair(hostId, onPin)` -> the paired host. `onPin` gets the PIN to enter on the host; the call then waits up to 5 minutes for the host to take it. Throws `PAIR_REFUSED` when the host does not accept.

A call answered 401 (the relay forgets its sessions when it stops) signs in once more and is sent again. A 502 means the host itself failed, and is thrown as `The host did not answer...` with the relay's reason. Any other failure is thrown as `The relay answered <status>`.
