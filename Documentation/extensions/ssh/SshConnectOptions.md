# SshConnectOptions

`extensions/ssh/SshConnectOptions.js`

Builds what the ssh2 client is given to dial one saved connection.

## Methods (all static)

- `build(config, secrets, seams)` -> `{ host, port, username, readyTimeout: 20000,
  keepaliveInterval: 30000, keepaliveCountMax: 3, hostVerifier, ...sign-in }`.
  `secrets` is `{ password, passphrase }` from [SshCredentials](SshCredentials.md); `seams`
  is `{ hostVerifier, readFile, env, platform, homeDir }` (all but `hostVerifier` for tests).
  The sign-in fields by `config.authMethod`:
  - `password`: `{ password, tryKeyboard: true }` (many servers take the password only as
    an answer to a keyboard-interactive prompt; [SshSession](SshSession.md) answers it).
    Throws `No password is saved for this connection`.
  - `key`: `{ privateKey, passphrase? }`, the key file read with a leading `~` expanded to
    the home folder. Throws `The private key file could not be read: <path> (<code>)`.
  - `agent`: `{ agent }`, `SSH_AUTH_SOCK`, or on Windows without one the OpenSSH agent pipe
    `\\.\pipe\openssh-ssh-agent`. Throws
    `No ssh-agent was found: SSH_AUTH_SOCK is not set for LumaBrowser` elsewhere (an app
    started from a desktop launcher may not inherit the variable).
- Statics `READY_TIMEOUT_MS`, `KEEPALIVE_INTERVAL_MS`, `KEEPALIVE_COUNT_MAX`,
  `WINDOWS_AGENT_PIPE`.

The keepalive holds an idle session through routers that drop quiet connections; three
unanswered keepalives (90 s) end it.
