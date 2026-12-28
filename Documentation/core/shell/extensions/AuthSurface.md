# AuthSurface

`core/shell/extensions/AuthSurface.js`

`context.auth`: lets an extension add its own kind of authentication (a verifier
with its type and the realms it serves) and report what its callers use. For
single sign-on it also serves the add-on's start and callback pages at a fixed
address on the web backend and issues the session once the identity provider
has vouched for someone. The verifier and the pages are removed with the
extension ([ExtensionTeardown](ExtensionTeardown.md)). A
[ContextSurface](ContextSurface.md).

## Methods

- `new AuthSurface({ registry = AuthVerifierRegistry.shared, getUsageLog = () => null, getSharingHost = () => null, mounts = ExtensionWebMounts.shared })`;
  `key` is `auth`. `getUsageLog()` answers the
  [AuthUsageLog](../../shared/auth/AuthUsageLog.md) and `getSharingHost()` the
  [SharingHostService](../../network-sharing/host/SharingHostService.md), or
  `null` before they exist. `mounts` is the
  [ExtensionWebMounts](ExtensionWebMounts.md).
- `forExtension(extensionId)` ->
  `{ registerVerifier, unregisterVerifier, mountWebRoutes, webUrl, issueSession, signedInUrl, recordUsage, usageLevel, types, realms, schemes, usageLevels }`:
  - `mountWebRoutes(router)`: serves an Express router on the web backend at
    `/auth/<extensionId>` and returns that path. Throws
    `Network Sharing is not available.` before the sharing host exists.
  - `webUrl(path = '')`: the full address of a page under that path
    (`<web base URL>/auth/<extensionId>/<path>`), from the host's
    `getWebBaseUrl()`. This is the address an identity provider is given.
  - `issueSession({ id, verifier, peerHint })`: the host's `issueSession` for
    the principal `id` of this extension's own verifier (`verifier` is the local
    id it was registered with, left out for the unnamed one). Answers
    `{ success: true, token, name, user }` or `{ success: false, error }`.
  - `signedInUrl(token)`: `/#session=<token>`, where a callback page sends the
    browser. The web client's
    [PairingGate](../../network-sharing/webapp/public/js/web/PairingGate.md)
    keeps the session from there; what follows `#` is never sent to a server.
  - `registerVerifier(verifier)`: adds the verifier to
    [AuthVerifierRegistry](../../shared/auth/AuthVerifierRegistry.md) and
    returns its registered id. Throws on an invalid one.
  - `unregisterVerifier(id)`: `id` is the one the verifier was given, not the
    registered one; leave it out for a verifier without an id. True when it
    existed.
  - `recordUsage(principal, delta)`: `AuthUsageLog.record`. Does nothing before
    the log exists.
  - `usageLevel()`: the level the host chose, `counts` before the log exists.
  - `types`, `realms`, `schemes`, `usageLevels`: the frozen constants of
    [AuthType](../../shared/auth/AuthType.md),
    [AuthRealm](../../shared/auth/AuthRealm.md),
    [PresentedCredential](../../shared/auth/PresentedCredential.md) and
    [UsageLevel](../../shared/auth/UsageLevel.md), so an add-on needs no path
    into core.
- `AuthSurface.verifierId(extensionId, localId)`: `ext.<extensionId>`, or
  `ext.<extensionId>.<localId>` when the verifier has an id. An add-on can
  therefore not replace a core verifier or another add-on's.

A `silent` flag on the verifier is dropped: an add-on's verifications are always
announced. A `signIn.path` the verifier names is always made a page under the
extension's own mount (`/start` becomes `/auth/<extensionId>/start`), so its
button on a sign-in card can only ever open its own pages.

## For add-on authors

```js
const { auth } = context;
const members = new Map([['<token>', { id: 'member-1', name: 'Sam' }]]);
const fieldsOf = (member) => ({ id: member.id, label: member.name, kind: 'person', user: true });

auth.registerVerifier({
  id: 'members',                          // optional; needed when the add-on registers more than one
  type: auth.types.CUSTOM,
  label: 'Member token',
  realms: [auth.realms.SHARING],
  verify(presented, context) {            // { scheme, secret, username }, { realm, ip, method, path }
    const member = members.get(presented.secret);
    return member ? fieldsOf(member) : null;
  },
  resolve(memberId, context) {            // the holder of a sign-in session, while it may still sign in
    const member = [...members.values()].find((candidate) => candidate.id === memberId);
    return member ? fieldsOf(member) : null;
  },
});
```

- `verify` runs on every request, so it must be synchronous and cheap. A promise
  counts as no match. Keep a slow password hash from running each time, as
  [VerifiedPasswords](../../../extensions/password-auth/VerifiedPasswords.md)
  does.
- Return the principal's fields
  ([AuthPrincipal](../../shared/auth/AuthPrincipal.md)) or `null`. `id` is
  required and must stay the same across requests, since usage is counted
  against it. `type` and `verifier` are filled in by the app.
- `owner: true` makes the caller act as the host's owner. Leave it out for
  guests.
- The type decides what `verify` is shown: `BASIC` only HTTP Basic auth with a
  username, `PASSWORD` any credential with a username, the others every
  credential the realm's surface reads, other verifiers' secrets included.
- `resolve` is needed for `BASIC`, `PASSWORD` and `CUSTOM` when people sign in
  to Network Sharing: they get a session token, and each request asks `resolve`
  who it stands for. Without it the sign-in is refused. Answer `null` once that person may no longer sign in.
- The Network Sharing sign-in form reaches a verifier only with a username or an
  access key; any other single secret there is taken for the PIN
  ([SharingSignIn](../../network-sharing/host/SharingSignIn.md)). A client can
  still send such a secret as its bearer.
- Callers that keep guessing a username credential are locked out by the app:
  `BASIC`, `PASSWORD` and `CUSTOM` verifiers are not asked until the lock ends.
  Misses without a username are not counted, so give a `CUSTOM` verifier that
  takes a bare secret one too long to guess.
- Name `MCP` only for callers who may drive the browser and the desktop.
- An older app has no `context.auth`: check for it before registering.

[PasswordAuthExtension](../../../extensions/password-auth/PasswordAuthExtension.md)
is a complete example.

## Single sign-on (Microsoft 365, Google, any OpenID Connect provider)

With single sign-on the person proves who they are at the provider, in their own
browser, so no secret ever reaches the app. The add-on needs two pages on the
host, and the app gives both a fixed address:

| Page | Address | Who opens it |
|---|---|---|
| start | `/auth/<extension id>/start` | the sign-in card's button |
| callback | `<web base URL>/auth/<extension id>/callback` | the provider, sending the browser back |

The callback address is the one to register with the provider (the redirect URI
of the app registration in Microsoft Entra or of the OAuth client in Google
Cloud). It has to match exactly, so read it from `auth.webUrl('/callback')` and
do not build it by hand. Both providers want `https` for anything but
`localhost`, so set the public URL in Settings > Network Sharing first; the web
base URL is that address.

```js
const express = require('express');
const { auth } = context;
const people = new Map();                 // provider id -> { name }, the accounts that signed in

auth.registerVerifier({
  type: auth.types.SSO,
  label: 'Microsoft 365',
  realms: [auth.realms.SHARING],
  signIn: { label: 'Sign in with Microsoft', path: '/start' },   // the button on the sign-in card
  resolve(id) {                           // who a session stands for; null ends the session
    const person = people.get(id);
    return person ? { id, label: person.name, kind: 'person', user: true } : null;
  },
});

const router = express.Router();
router.get('/start', (req, res) => {
  // Remember a single-use state (and a PKCE verifier), then send the browser to the provider's authorize
  // address with redirect_uri = auth.webUrl('/callback').
});
router.get('/callback', async (req, res) => {
  // 1. Check req.query.state is one you issued, once.  2. Exchange req.query.code for the id token and check its
  // signature, issuer, audience and nonce.  3. Decide whether this account may sign in (tenant, domain, a list).
  people.set(account.id, { name: account.name });
  const session = auth.issueSession({ id: account.id, peerHint: 'Microsoft 365' });
  if (!session.success) return res.status(503).send(session.error);
  return res.redirect(auth.signedInUrl(session.token));
});
auth.mountWebRoutes(router);
```

- A single sign-on verifier has no `verify`: it is never shown a credential.
  `resolve` is required, and is asked on every request of every session, so
  answer from memory or a store, never from the provider.
- `issueSession` only signs in someone the verifier's own `resolve` knows, so
  record the account before calling it. The session is listed with the paired
  devices in Settings > Network Sharing, where the host can revoke it, and it
  ends by itself once `resolve` answers `null`.
- The state check is the add-on's job, and it is what stops another site from
  completing a sign-in it started. Keep the provider's tokens out of the session:
  the app needs only to know who the person is.
- A session opens the realms the verifier names. Name `SHARING`; leave out `API`
  and `MCP` unless these people may drive this computer.
- The usual permission overrides apply through the `overrides` field of what
  `resolve` returns ([AuthPrincipal](../../shared/auth/AuthPrincipal.md)).
- The native Android app and a paired desktop sign in with the PIN or a key;
  the button shows on the web client's card.
