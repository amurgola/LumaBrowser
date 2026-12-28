# PresentedCredential

`core/shared/auth/PresentedCredential.js`

What a request offered as proof of who sent it: the secret, the username when
one came with it, and the scheme (where it was found). It is a frozen value and
decides nothing about whether the credential is any good;
[AuthVerifierRegistry](AuthVerifierRegistry.md) does that.

## Methods

- `new PresentedCredential({ scheme, secret, username = null })`: stores the
  three fields as given and freezes the instance. Callers normally use `of` or
  `from`, which clean their input.
- `PresentedCredential.of(scheme, secret, username = null)`: a credential, or
  `null` when `secret` is not a non-empty string. The username is trimmed; an
  empty or non-string one becomes `null`. The secret is kept exactly as given,
  spaces included.
- `PresentedCredential.from(value)`: for a credential a caller already took off
  its request. An instance is returned as it is; a string is trimmed and read
  as a bearer; anything else, or an empty string, is `null`. A plain object
  with the same fields is not an instance, so it is `null` too.
- `hasUsername`: true when a username came with the secret.
- Schemes: `BEARER` (`bearer`), `HEADER` (`header`), `BASIC` (`basic`), `QUERY`
  (`query`), `COOKIE` (`cookie`) and `FORM` (`form`: the fields of a sign-in
  request, as opposed to something every request carries).
