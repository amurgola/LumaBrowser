# CredentialReader

`core/shared/auth/CredentialReader.js`

Reads the credential a request presents from the sources a surface accepts,
first match first. It is the one reader behind the REST API
([ApiSecurity](../../shell/ApiSecurity.md)), Network Sharing, the MCP endpoint
([McpHttpService](../../network-sharing/webapp/McpHttpService.md)), the
automation servers ([ExposedServerKeyGuard](../net/ExposedServerKeyGuard.md))
and the extensions' token checks.

## Methods

- `CredentialReader.read(req, sources)`: `sources` is a list of
  [CredentialSource](CredentialSource.md) in the order to try. Returns the first
  [PresentedCredential](PresentedCredential.md) found, or `null`.
- `CredentialReader.secret(req, sources)`: only the secret, or `null`, for the
  callers that compare one token and need nothing else.
- `CredentialReader.secretFromHeaders(headers, sources)`: the same for callers
  that were handed the headers and not the request. Missing headers read as
  none, and a query source finds nothing.

The first source that holds a credential wins even when that credential turns
out to be wrong: the later sources are not tried after a refusal.
