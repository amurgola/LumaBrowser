# AuthType

`core/shared/auth/AuthType.js`

The kinds of authentication the app knows, so every layer can tell how a caller
proved who it is. Each verifier has one type, and
[AuthVerifierRegistry](AuthVerifierRegistry.md) stamps it on the principal.

## Types

- `API_KEY` (`api-key`): one secret that is the whole credential, made by the
  host and handed to the caller.
- `TOKEN` (`token`): one secret the app issued itself: a pairing, a sign-in
  session, the token of this launch's own pages.
- `BASIC` (`basic`): a username and password sent with every request as HTTP
  Basic auth.
- `PASSWORD` (`password`): a username and password, signed in once for a session
  token, and accepted as Basic auth too.
- `SSO` (`sso`): single sign-on. An identity provider (Microsoft 365, Google)
  vouches for the person in a browser redirect, so no secret is ever presented
  to the app; the verifier issues a session once the provider has answered
  ([AuthSurface](../../shell/extensions/AuthSurface.md) `issueSession`).
- `CUSTOM` (`custom`): the verifier's own logic decides what it accepts.

## Methods

- A verifier of the `sso` type is never shown a presented credential
  (`accepts` is false for it), is not guessable, and its sign-in ends in a
  session token.

- `AuthType.isValid(type)`: whether it is one of `AuthType.ALL`.
- `AuthType.accepts(type, presented)`: whether a verifier of this type is shown
  this [PresentedCredential](PresentedCredential.md) at all. `basic` takes the
  Basic scheme with a username only; `password` takes any scheme with a
  username; the other three take anything.
- `AuthType.isGuessable(type)`: true for `basic`, `password` and `custom`
  (`GUESSABLE`): a person chose the secret, so it may be short enough to guess.
  These are the types a lockout holds back
  ([AuthVerifierRegistry](AuthVerifierRegistry.md)).
- `AuthType.secretIsBearer(type)`: true for `api-key` and `token`
  (`SECRET_IS_BEARER`): after a sign-in the caller goes on presenting the same
  secret. The others get a session token
  ([SharingSignIn](../../network-sharing/host/SharingSignIn.md)).
- `AuthType.signsIn(type)`: true for `api-key`, `password` and `sso`
  (`SIGN_IN`): the kinds a sign-in form can offer a person. A `custom` verifier still sees a
  sign-in that carries a username, but no form is told to offer it.
