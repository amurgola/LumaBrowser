# AuthRealm

`core/shared/auth/AuthRealm.js`

The parts of the app a credential can open. A verifier names the realms it
serves and each surface verifies in its own
([AuthVerifierRegistry](AuthVerifierRegistry.md)).

## Realms

- `API` (`api`): the local REST gateway family: `/api`, the app's own pages, the
  image server proxy.
- `SHARING` (`sharing`): Network Sharing: `/sharing` on the gateway, the TLS
  listener and the web backend.
- `MCP` (`mcp`): the remote MCP endpoint on the web backend, which drives the
  browser and the desktop.

## Methods

- `AuthRealm.isValid(realm)`: whether it is one of `AuthRealm.ALL`.

## Why

The three reach very different things. With separate realms a guest's pairing
token never opens the local API, and the remote MCP endpoint opens only for a
verifier that names it. Of the built-in verifiers that is the core API key alone
([CoreApiKeyVerifier](../../shell/api-security/CoreApiKeyVerifier.md)).
