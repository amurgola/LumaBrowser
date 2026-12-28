# SharingSignIn

`core/network-sharing/host/SharingSignIn.js`

Turns what a client sent to `POST /sharing/pair` into the bearer token it uses
from then on. The host PIN pairs a new device
([PinPairing](PinPairing.md)); anything else is verified in the `sharing` realm
and signs in as its principal.

## Methods

- `new SharingSignIn({ pairing, verifiers, tokens, getInstanceName })`:
  `pairing` is PinPairing, `verifiers` the
  [AuthVerifierRegistry](../../shared/auth/AuthVerifierRegistry.md), `tokens` the
  [TokenStore](../TokenStore.md).
- `signIn(secret, { ip, peerHint, username, req })`: the PinPairing result shape,
  `{ success: true, token, name, user }` or
  `{ success: false, error, retryAfterMs? }`:
  1. A username with an empty password: `Wrong username or password.`. Neither
     the PIN nor a verifier is tried, and no miss is counted.
  2. No username and not an access key: the PIN, handed to `pairing.pair`. No
     verifier sees it.
  3. No verifier accepts it: `Too many attempts. Try again later.` with
     `retryAfterMs` when the caller was already locked out before this try, else
     `Wrong username or password.` (which does not say which half was wrong), or
     `Unknown or disabled access key.` without a username. A key sent with a
     username is accepted even while the caller is locked out.
  4. Accepted, but the verifier could not vouch for a session later (it has no
     `resolve`, or does not resolve this principal): `This kind of sign-in cannot
     keep a session.`, and no token is issued.
  5. Accepted: `token` is the secret itself for an `api-key` or `token` principal
     and for a session token typed in again, and a new session token for any
     other [AuthType](../../shared/auth/AuthType.md). `user` is the user's name,
     or `null` when the principal is not a named user.
- `sessionFor(subject, { peerHint })`: single sign-on. A session token for the
  principal a verifier vouches for (`subject` is `{ verifier, id }`) when no
  secret was presented here, because the person signed in at an identity
  provider. Answers `{ success: true, token, name, user }`, or
  `{ success: false, error: NO_SESSION }` when the verifier is gone, does not
  serve Network Sharing, or does not know the id.
- `methods()`: what a sign-in form can offer: `pin`, then the type of each
  sharing verifier a person can sign in with, once each. `GET /sharing/info`
  sends it as `signIn`.
- `options()`: the sign-ins a person starts by opening a page, as
  `{ type, label, url }` with `url` a path on this host. `GET /sharing/info`
  sends it as `signInOptions`, and the web client's sign-in card shows one
  button for each.
- `SharingSignIn.presentedOf(secret, username)`: the
  [PresentedCredential](../../shared/auth/PresentedCredential.md) (scheme
  `form`), or `null` for the PIN. A username that is not blank makes it a
  username and password, with the password's spaces kept. Without one, only a
  secret starting with `lumauser_` is a credential, and it is trimmed. A username
  with an empty password is `null` as well; `signIn` refuses that itself.

## Session tokens

A session token is a TokenStore entry that names its subject
(`{ verifier, id }`), labelled with the principal's name and carrying the
client's `peerHint`. The host sees it among the paired devices and can revoke it
there. [PairingTokenVerifier](auth/PairingTokenVerifier.md) turns it back into
the principal through the verifier's `resolve` on every request.

## Why

A password should be sent once, not kept by the client, so it is exchanged for a
token the host can revoke on its own. A key already is such a secret, so it
stays the bearer. A session token presented here stays the same session: a second
one made from it would outlive the host revoking the first.
