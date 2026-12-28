# ApiSecurity

`core/shell/ApiSecurity.js`

The policy guarding the app's `/api` gateway: which network origins may call
it, that a caller showing no credential is a local program or one of the app's
own pages, and whether a credential is required. It also owns the stored
`luma_*` API keys and offers them to every surface as a verifier in the
[AuthVerifierRegistry](../shared/auth/AuthVerifierRegistry.md), so Network
Sharing and the remote MCP endpoint accept them too. The sd-server
[AuthProxy](../image-server/server/AuthProxy.md) runs this policy's middleware.

## Methods

- `new ApiSecurity(db, { verifiers })`; `db` is the settings database
  (`get(key, def)`, `set(key, value)`), or `null` for an in-memory policy that
  never persists. `verifiers` is the AuthVerifierRegistry the policy verifies in
  and registers its own two verifiers in (see below). The app passes the shared
  one ([FoundationServices](../../app/services/FoundationServices.md)); without
  it the policy gets a private registry.
- `reload()` re-reads the stored policy (settings key `core.apiSecurity`).
- `middleware({ allowNavigation = false })` returns Express middleware. It reads
  the live policy, so a `reload()` or setter applies to an already-mounted
  middleware. A request that passes gets `req.authPrincipal`: the
  [AuthPrincipal](../shared/auth/AuthPrincipal.md) its credential belongs to, or
  `null` when it showed none or one no verifier knows. In order:
  1. 403 `Origin not allowed by API security policy` when the peer address fails
     the network mode.
  2. A request whose credential a verifier of the `api` realm accepts passes
     here: an API key, or a credential an extension's verifier knows. Its holder
     is trusted from any page and through any proxy. The internal token is the
     exception: its principal still goes through steps 3 and 4.
  3. 403 with the [WebOriginGuard](api-security/WebOriginGuard.md) reason when
     another site's page sent the request or it came under a name DNS rebinding
     would use. `allowNavigation` (the page routes) lets a link or a typed
     address open a page.
  4. 401 `This request came through a proxy...` when the request carries a
     forwarding header (`Forwarded`, `X-Forwarded-For`, `X-Forwarded-Host`,
     `X-Real-IP`, `Via`, `CF-Connecting-IP`) and the mode is not `any`: the peer
     address is the proxy's, so the network rule says nothing about the caller.
  5. 401 `Invalid or missing API key` when keys are required and no verifier
     accepted the request's credential. `/health` is exempt from this
     step only (liveness probes, including the stdio MCP bridge's auto-start
     check).
- `internalToken()` is what the app's own pages send in place of an API key
  ([InternalBearerInjector](../../app/ready/InternalBearerInjector.md) adds it).
  It is new on every launch and never stored. It satisfies step 5 only: it does
  not make a foreign page (step 3) or a proxied request (step 4) ours.
- `keyEntryFor(key)` returns `{ id, label }` of the stored entry a key (trimmed)
  belongs to, or `null`. Keys are compared with
  [SecretCompare](../shared/auth/SecretCompare.md).
- `isValidKey(key)` is true when `keyEntryFor(key)` finds an entry. It ignores
  `requireApiKey`; the caller decides whether a key is needed.
- `getConfig()` returns a copy of `{ networkMode, ipWhitelist, requireApiKey, apiKeys }`.
- `setNetworkMode(mode)`, `setWhitelist(list)`, `setRequireApiKey(enabled)`
  return `{ success }` or `{ success: false, error }`. `setWhitelist` trims and
  de-duplicates, and rejects the whole list on the first invalid entry.
- `createKey(label)`, `updateKeyLabel(id, label)`, `refreshKey(id)` return
  `{ success, key: entry }`; `deleteKey(id)` returns `{ success }`. Unknown ids
  return `{ success: false, error: 'Key not found' }`.
- `ApiSecurity.STORAGE_KEY`, `ApiSecurity.VALID_MODES`, `ApiSecurity.SOURCES`.

Network modes: `any` (everyone), `system` (loopback only), `lan` (loopback,
private, link-local, CGNAT via [IpClass](../shared/net/IpClass.md)),
`whitelist` (the [IpWhitelist](api-security/IpWhitelist.md)).

## Reading and verifying a credential

[CredentialReader](../shared/auth/CredentialReader.md) reads the credential from
`ApiSecurity.SOURCES`, first match wins: `Authorization: Bearer <key>`, then
`X-Api-Key`, then HTTP Basic auth. A key works as the Basic password, with any
username or none; a username and password reach an extension's verifier that
takes them. The policy then verifies it in the `api` realm
([AuthRealm](../shared/auth/AuthRealm.md)). It registers two verifiers itself:

- [CoreApiKeyVerifier](api-security/CoreApiKeyVerifier.md): the stored keys, in
  the `api`, `sharing` and `mcp` realms.
- [InternalTokenVerifier](api-security/InternalTokenVerifier.md): the internal
  token, in the `api` realm only.

Extensions add theirs through `context.auth`
([AuthSurface](extensions/AuthSurface.md)).

A credential that carries a username counts toward the registry's wrong-guess
lockout ([AttemptThrottle](../shared/auth/AttemptThrottle.md)). During a lockout
such a credential is not looked at, so even a valid key sent with a Basic
username is treated as unknown; the same key as Bearer or `X-Api-Key` works.

Helpers: [ApiSecurityConfig](api-security/ApiSecurityConfig.md) (stored shape
and defaults), [IpWhitelist](api-security/IpWhitelist.md),
[ApiKeyEntry](api-security/ApiKeyEntry.md) (key entries),
[WebOriginGuard](api-security/WebOriginGuard.md) (foreign pages and rebinding),
[OpenAccessMigration](api-security/OpenAccessMigration.md) (the one-time
narrowing of an old profile's `any` with no key).

## Who needs a key

| Caller | No key required | Key required |
|---|---|---|
| A local program (curl, the MCP bridge, the CLI) | passes | needs a key |
| The app's own pages on the gateway | pass | pass with the internal token |
| A page on any other origin, another local port included | needs a key | needs a key |
| Anything through a reverse proxy or tunnel (mode not `any`) | needs a key | needs a key |

A credential an extension's verifier accepts in the `api` realm counts as a key
in this table.

Network Sharing (`/sharing`) and webhooks (`/hooks`) are not behind this policy.
Network Sharing verifies in the same registry under its own realm, where a core
API key is accepted too; webhooks check their own secrets.
