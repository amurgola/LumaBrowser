# SshConnectionConfig

`extensions/ssh/SshConnectionConfig.js`

Shapes and checks a user-supplied SSH connection before it is stored. Secrets are never part
of the config.

## Methods (all static)

- `normalize(input)` -> `{ name, host, port, username, authMethod, privateKeyPath }`: text
  fields trimmed; an empty port is `22`, anything else `Number(port)`; `authMethod` is one of
  `key`, `password`, `agent` (an unknown value becomes `key`); `privateKeyPath` is kept only
  for `key`. Other input fields (a password, an id) are dropped.
- `validate(config)` throws: `A connection name is required`, `A host is required`,
  `The host must not contain spaces`, `A username is required`,
  `The port must be a number from 1 to 65535`, `A private key file is required for key sign-in`.
- `AUTH_METHODS`, `DEFAULT_AUTH_METHOD` (`key`), `DEFAULT_PORT` (22), `MAX_PORT`.
