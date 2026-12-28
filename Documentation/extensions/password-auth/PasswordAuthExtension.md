# PasswordAuthExtension

`extensions/password-auth/PasswordAuthExtension.js`

Main-process side of Password Sign-in, a test extension (`debugOnly: true`) that
adds username and password as a kind of authentication through `context.auth`
([AuthSurface](../../core/shell/extensions/AuthSurface.md)). It exercises the
shared verifier list from outside core.

## Methods

- `activate(context)`: builds [PasswordUsers](PasswordUsers.md) over
  `context.db`, registers a [PasswordVerifier](PasswordVerifier.md) of type
  `password`, and resolves `{ users, verifierId }`, the API
  [routes](routes.md) uses. `verifierId` is `ext.password-auth`.
- `deactivate()`: unregisters the verifier, so passwords and their sessions stop
  working. The users stay stored.
- `PasswordAuthExtension.realmsOf(auth)`: the realms a password may open:
  Network Sharing first (the default for a new user), then the local API. Never
  the remote MCP endpoint.

## Entry files

- `manifest.js`: id `password-auth`, `debugOnly`, `core:database` for its
  settings (no tables), routes from `routes.js`.
- `main.js`: `{ activate, deactivate }` delegating to one instance.
- [routes.js](routes.md): the owner's REST routes for managing the users. There
  is no user interface.
