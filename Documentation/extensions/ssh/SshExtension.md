# SshExtension

`extensions/ssh/SshExtension.js`

Activation wiring of the SSH add-on. Nothing is dialled at start-up: a connection opens when
it is first used.

## Methods

- `new SshExtension(overrides = {})`: `overrides.secrets` (a secret store),
  `overrides.createClient` and `overrides.optionSeams` are test seams passed on to
  [SshConnectionManager](SshConnectionManager.md).
- `activate(context)`: opens the sealed secret store
  ([TriggerSecrets](../../core/llm-server/chat/triggers/TriggerSecrets.md) over
  `context.db.getRawDb()`, `open()` awaited so every later read answers from memory), builds
  [SshCredentials](SshCredentials.md), [SshHostKeys](SshHostKeys.md), the manager and the
  [SshService](SshService.md), and registers [SshSetupActions](SshSetupActions.md) with
  `context.setupTab.onInvoke` when the surface exists. Returns `{ getService() }`, which
  [routes.js](routes.md) reads through `context.extensionApi`.
- `deactivate()`: closes every session; `getService()` is null afterwards.
- `getService()`: the running service, or null while inactive.

## Why TriggerSecrets

It is the app's existing "one sealed secret per id" store (the Personal Hub reuses it the
same way). The SSH secrets live under ids `ssh.<connection id>.password` and
`ssh.<connection id>.passphrase`, so they share its `core.triggers.secret.` key prefix.
