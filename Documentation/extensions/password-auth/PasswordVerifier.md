# PasswordVerifier

`extensions/password-auth/PasswordVerifier.js`

The credential verifier this extension adds to the app's list: a username and
password, from a sign-in form or HTTP Basic auth, is the user it names when the
password matches and the user may use the realm asked for.

## Methods

- `new PasswordVerifier({ users, type, realms, verified })`: `users` is
  [PasswordUsers](PasswordUsers.md); `type` and `realms` are the values
  `context.auth` gave; `verified` is a
  [VerifiedPasswords](VerifiedPasswords.md), a new one by default. The label is
  `Username and password`.
- `verify(presented, { realm })`: `{ id, label, kind: 'person', user: true }`,
  or `null` for an unknown username, a user without that realm, or a wrong
  password. In the first two cases the password is still hashed, against a
  throwaway record, so the time a refusal takes does not say which names exist.
- `resolve(userId, { realm })`: the same fields for the user a sign-in session
  stands for, while the user exists and may use the realm; else `null`.

Lockouts for wrong guesses are not its work:
[AuthVerifierRegistry](../../core/shared/auth/AuthVerifierRegistry.md) counts
them for every credential with a username.
