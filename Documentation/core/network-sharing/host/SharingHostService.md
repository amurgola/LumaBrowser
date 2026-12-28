# SharingHostService

`core/network-sharing/host/SharingHostService.js`

The host side of Network Sharing: the enable toggle, PIN pairing, share
toggles, issued tokens, share links, the resource manifest and the listeners
(TLS, web backend, GPU lender). [SharingRouter](routes/SharingRouter.md) calls
back into it for auth, manifest and proxy targets. A facade: the work lives in
the collaborators linked below.

## Construction

`new SharingHostService({ db, getPort, getChatRouter, getImageRouter,
getVideoRouter, llmServerService, imageServerService, voiceServices, notifier,
mcpAggregator, verifiers, usageLog, discovery, getAgentManager, getAppVersion })`

- `db` (required): the SettingsDatabase; throws `SharingHostService requires a SettingsDatabase` without it.
- `getChatRouter` / `getImageRouter` / `getVideoRouter` default to
  `global.__lumaChatRouter` / `global.__lumaImageRouter` /
  `global.__lumaVideoRouter`; `getAgentManager` to `global.__lumaAgentManager`.
- `verifiers`: the [AuthVerifierRegistry](../../shared/auth/AuthVerifierRegistry.md)
  credentials are verified in (a new, empty one by default). The service registers its own
  [PairingTokenVerifier](auth/PairingTokenVerifier.md) and
  [AccessKeyVerifier](auth/AccessKeyVerifier.md) in it. The app passes the shared registry, which already holds the
  [CoreApiKeyVerifier](../../shell/api-security/CoreApiKeyVerifier.md), so a core API key stands in for a pairing
  token.
- `usageLog`: the app's [AuthUsageLog](../../shared/auth/AuthUsageLog.md); without one the service makes its own over
  `usage`, with no activity log.
- `notifier(info)` is called once per newly paired client.
- New injection points: `discovery` (NetworkDiscovery shape, for tests),
  `getAgentManager`, `getAppVersion` (defaults to `electron.app.getVersion()`, null outside Electron).
- Public fields kept from legacy: `enabled` (the in-memory flag; tests and
  callers may set it), `instanceId`, `tokens` ([TokenStore](../TokenStore.md)),
  `shares` ([ShareStore](../ShareStore.md)), `usage` ([UsageStore](../UsageStore.md)).

## Methods

Config and lifecycle:
- `isEnabled()`, `getPort()` (falls back to 3000), `getInstanceName()`,
  `getBindMode()`, `getShareFlags(credential?)` (the master flags, or one
  credential's once its user's overrides apply: [AccessPolicy](AccessPolicy.md)),
  `getAppVersion()`.
- `getInfo()`: the `/sharing/info` body `{ name, id, proto: 1, requiresPin: true, signIn, signInOptions, enabled, version, tls }`.
  `signInOptions` lists the sign-ins a person starts by opening a page (single sign-on) as `{ type, label, url }`
  ([SharingSignIn](SharingSignIn.md) `options`).
  `signIn` lists the kinds of sign-in the host takes ([SharingSignIn](SharingSignIn.md) `methods`): `pin`, then the type
  of each sharing verifier a person can sign in with (`api-key`, and `password` or `custom` once an extension adds one).
- `getConfig()`: everything the settings UI shows, including `users` and
  `usageLevel`; never the raw PIN or a user's key.
- `getUsageLevel()`, `setUsageLevel(level)`: how much is kept about what callers use
  ([UsageLevel](../../shared/auth/UsageLevel.md): `counts`, `models` or `verbose`); an unknown level replies
  `{ success: false, error }`.
- `setEnabled(enabled)`: enabling needs a PIN (else reverts and returns
  `Set a PIN before enabling Network Sharing.`), then advertises over mDNS and
  starts TLS and (if on) the web backend; a failed bind only warns. Disabling
  stops the advert, both listeners and every GPU lend.
- `setPin(pin)` (6 to 8 digits, else `PIN must be 6 to 8 digits.`; forgives
  lockouts, re-advertises),
  `clearPin()` (also disables), `setInstanceName(name)`, `setBindMode(mode)`,
  `setShareFlag(flag, value)` (unknown flag fails; turning `shareGpus` off
  releases a live lend immediately).
- `setRpcLending(s)`, `getRpcLending()`, `setTlsServer(s)`, `getTlsPort()`,
  `setTlsPort(port)` (validates, rebinds live), `getTlsInfo()` (`{ port,
  fingerprint256 }` or null while TLS is not serving).
- `setWebServer(s)`, `registerWebMount(prefix, handlers)` (unregister
  function, no-op without a web server), `isWebEnabled()`, `isWebRunning()`,
  `getWebPort()`, `getWebConfig()`, `setWebEnabled(enabled)` (pending while the
  host is off; a failed bind reverts the toggle), `setWebPort(port)`,
  `webClientApp()` (the web backend's app for the TLS listener, null while the web backend is off),
  `getWebPublicUrl()`, `setWebPublicUrl(url)`, `checkPublicUrlReachable({ fetch, timeoutMs })`
  (`{ skipped: true }`, or `{ ok, publicUrl, error? }` via [PublicUrlProbe](PublicUrlProbe.md)).
- `getWebAllowedTools(credential?)`, `setWebAllowedTools(tools)`, `getSharedTurnTools(credential?)` ([WebToolAllowList](WebToolAllowList.md)); a user with their own tool list gets that list instead of the master one. `getWebConfig()` also carries `webDefaultTools`, what applies while nothing was chosen.

Tokens, pairing and usage:
- `listTokens()` (usage joined by each token's `usageId`, so a session row
  shows its user's totals), `revokeToken(id)`, `removeToken(id)` (drops a
  device's usage; a user's totals stay with the user), `revokeAllTokens()`, `verifyToken(token)`.
- `verifyCredential(credential, { realm, req, quiet })`: the
  [AuthPrincipal](../../shared/auth/AuthPrincipal.md) of a
  [PresentedCredential](../../shared/auth/PresentedCredential.md) (or of a bare secret, read as a bearer), else null: a
  paired device, a sign-in session (the principal it was signed in as), a named user (`user: true`, with its
  `overrides`), a core API key (`owner: true`), or whatever an extension's verifier accepts. `realm` is the
  [AuthRealm](../../shared/auth/AuthRealm.md) to verify in, `sharing` by default; [McpHttpService](../webapp/McpHttpService.md)
  passes `mcp`. `req` tells the verifiers and the usage log where the request came from. `quiet` is for re-checking a
  credential that was already verified, so it is not logged again.
- `recordUsage(principal, delta)`: banks a request's use through the usage log, at the chosen level. `delta` is `{ tokens,
  images, videos, model, promptTokens, completionTokens }`. API-key callers are banked under their key's id; a
  principal without an id is skipped.
- `issueSession(subject, { peerHint })`: single sign-on. [SharingSignIn](SharingSignIn.md)`.sessionFor`: a session token
  for the principal a verifier vouches for, refused with `Network Sharing is disabled on the host` while sharing is off.
  Add-ons reach it as `context.auth.issueSession` ([AuthSurface](../../shell/extensions/AuthSurface.md)), only for
  their own verifier.
- `getWebBaseUrl()`: where a browser reaches the web backend (the configured public URL, else this computer's LAN
  address): the start of the callback address an identity provider is given.
- `pair(secret, { ip, peerHint, username, req })`: [SharingSignIn](SharingSignIn.md)`.signIn`. A PIN pairs a new device
  ([PinPairing](PinPairing.md)); a user's access key (`lumauser_...`) signs in as that user and answers
  `{ success, token: <the key>, name, user }`; with a `username`, `secret` is that user's password, checked by whichever
  sharing verifier takes it, and the token is a new session token.
  `setNotifier(fn)`.

- `mediaPicksFor(credential, picks)`: the image, edit and video models a shared agent turn's media tools run on:
  the client's picks, and for a user with an image model list only models on it (their pick, else the slot's
  current model, else the first allowed).

Events and the Dashboard mirror:
- `events`: the [SharingEventLog](events/SharingEventLog.md); `publishEvent(fields)` adds to it (the alert
  sources in [HostAlertSources](events/HostAlertSources.md) and finished web chat replies in
  [ChatCompletionTurn](llm/ChatCompletionTurn.md) call it).
- `clientInfo(credential)`: the `GET /sharing/client` body `{ name, user, notifications, dashboard, conversations }`
  (`dashboard` and `conversations` also need their backend).
- `setDashboardBackend(backend)`, `getDashboardBackend()`: the [RemoteDashboard](dashboard/RemoteDashboard.md)
  set by `app/services/SharingServices.js`, or null.
- `setConversationBackend(backend)`, `getConversationBackend()`: the
  [RemoteConversations](conversations/RemoteConversations.md) of the conversation mirror, or null.
- `conversationTurns`: the [LiveConversationTurns](conversations/LiveConversationTurns.md) every mounted router shares.

Users ([SharingUsers](SharingUsers.md)):
- `listUsers()`, `createUser({ name, kind })`, `updateUser(id, fields)`,
  `setUserOverrides(id, overrides)`, `rotateUserKey(id)`, `removeUser(id)`,
  `userLoginLink(id)`.
- `permissionCatalog()`: what a user's overrides can name, whatever the master
  toggles say: `{ llms: [{ ref, label, kind }], imageModels: [{ id, label,
  kinds, grouping? }], shareFlags, toolGroups }`.

Share links ([ShareLinkPublisher](ShareLinkPublisher.md)):
- `getShareLinkStatus()`, `createShareLink({ kind, targetId, title })`,
  `resolveShare(token)`, `listShareLinks()`, `revokeShareLink(id)`,
  `revokeAllShareLinks()`, `lanAddress()`.

Manifest and proxy targets:
- `buildManifest(credential?)` ([HostManifestBuilder](HostManifestBuilder.md),
  with the credential's flags, then narrowed to its user's models),
  `allowedLlmRefs(credential?)`, `imageModelDenied(role, modelId, credential?)`
  ([HostModelInventory](HostModelInventory.md); a user with an image model list
  is held to it even when no model is named, since the host default runs then),
  `hostDialPosition(modelRef?)`
  ([HostDialPosition](HostDialPosition.md)).
- `getChatRouter()`, `getImageRouter()`, `getVideoRouter()`, `getChatStore()`,
  `getVoiceServices()`, `getAgentManager()`.
- `enqueueImage(fn)` / `enqueueVideo(fn)`: FIFO over one key each (`image`,
  `video`) of [FileMutationQueue](../../shell/FileMutationQueue.md); a failed
  job never wedges a queue, and a long clip never holds up image requests.
- `shutdown()`: stops the advert and every listener, swallowing errors.

## Collaborators

[HostSettings](HostSettings.md) (persisted keys), [HostListeners](HostListeners.md),
[HostAdvertiser](HostAdvertiser.md), [PinPairing](PinPairing.md),
[SharingSignIn](SharingSignIn.md), [SharingUsers](SharingUsers.md),
[ShareLinkPublisher](ShareLinkPublisher.md), [LanAddress](LanAddress.md),
[WebToolAllowList](WebToolAllowList.md), [HostManifestBuilder](HostManifestBuilder.md),
[HostModelInventory](HostModelInventory.md), [HostDialPosition](HostDialPosition.md).

## Why

The router stays mounted and every handler checks `isEnabled()`, so toggling
sharing never rebinds a port. Sharing with no PIN is never allowed; the
[AttemptThrottle](../../shared/auth/AttemptThrottle.md) lockouts are what keep a short PIN from
being guessed, even behind a proxy that hides callers' addresses.
