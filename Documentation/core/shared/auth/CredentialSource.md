# CredentialSource

`core/shared/auth/CredentialSource.js`

One place on a request where a credential may sit. Each surface lists the
sources it accepts, in order, and [CredentialReader](CredentialReader.md) tries
them.

## Methods

- `CredentialSource.bearer()`: the `Authorization: Bearer` token; the case of
  the word does not matter.
- `CredentialSource.header(name)`: a named header, matched by its lower-case
  name.
- `CredentialSource.basic()`: `Authorization: Basic`, which is also what
  `http://name:password@host` sends.
- `CredentialSource.query(name)`: a named query parameter.
- `CredentialSource.cookie(name)`: a named cookie.
- `read(req)`: the [PresentedCredential](PresentedCredential.md) this source
  holds, or `null`. `req` needs only `headers` (and `query` or `url` for a query
  source), so an Express request, a raw `http` request and a WebSocket upgrade
  read the same way. A missing request reads as `null`.
- `new CredentialSource(scheme, name = null)`: what the factories call; the
  instance is frozen. A scheme with no place on a request (`form`) reads as
  `null`.

## What each source accepts

- Bearer, header and query values are trimmed, and an empty one presents
  nothing. A header that arrives as an array presents nothing.
- Basic: the decoded text is split at its first colon, so a password may hold
  colons, and the password keeps its spaces. No colon or an empty password
  presents nothing. An empty username is no username, so a key can be sent as
  the password alone.
- Query: the parsed `req.query` is used when it has the parameter, else `url` is
  parsed. The first value of a repeated parameter counts.
- Cookie: the value is URI-decoded; one that does not decode is kept as it is.
