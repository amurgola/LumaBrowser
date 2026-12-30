# ssh (manifest.js, main.js)

`extensions/ssh/manifest.js`, `extensions/ssh/main.js`

The SSH add-on: the user saves SSH connections to their servers, a connection manager opens
each one when it is first used and keeps it open, and the chat agent, external MCP clients
and REST API clients run commands on them. `distributable`: it ships as its own zip
(`npm run build:extensions` writes `dist/extensions/ssh.zip`); a dev checkout loads it from
`extensions/` like every other extension.

## Entry

- `manifest.js`: id `ssh`, requires `core:database`, `main: './main.js'`,
  `routes: './routes.js'` (mounted at `/api/ext/ssh`), `mcpTools: './mcp-tools.js'` and
  `setupTab { id: 'ssh', label: 'SSH', file: './setup-ui.js', assets }` (group
  `integrations`, the default). The Setup entry and its stylesheet stay at the extension
  root because the loader whitelist and URL stamping use the basename.
- `main.js` holds one [SshExtension](SshExtension.md) and exports
  `{ activate(context), deactivate(), getService() }`. `getService()` is how
  [mcp-tools.js](mcp-tools.md) reaches the running [SshService](SshService.md).

## Parts

| Part | File |
| --- | --- |
| Saved connections (no secrets) | [SshConnectionStore](SshConnectionStore.md), shaped by [SshConnectionConfig](SshConnectionConfig.md) |
| Passwords and key passphrases, sealed | [SshCredentials](SshCredentials.md) |
| Trusted host keys | [SshHostKeys](SshHostKeys.md) |
| Live sessions | [SshConnectionManager](SshConnectionManager.md) over [SshSession](SshSession.md), dialled with [SshConnectOptions](SshConnectOptions.md) |
| One command | [SshCommandRun](SshCommandRun.md) |
| Everything a front end calls | [SshService](SshService.md) |
| Front ends | [SshTools](SshTools.md) (MCP), [routes](routes.md) (REST), [SshSetupActions](SshSetupActions.md) and [setup-ui](setup-ui.md) (the Setup tab) |

## Flow

1. The user adds a connection in LLM, Setup, SSH: name, host, port, username and one sign-in
   method (a private key file with an optional passphrase, a password, or the running
   ssh-agent). The config goes to the store; the secret goes to the sealed secret store.
2. A model calls `ssh_run({ connection, command })`, or a client posts to
   `/api/ext/ssh/connections/:id/run`. The connection is named by its id or its name.
3. The manager hands out the connection's open session, or dials one: the host key is
   checked first, then the sign-in runs. The session stays open (a keepalive every 30 s) until
   the user or a caller disconnects it, the connection is edited or removed, the server drops
   it, or the app quits.
4. The command runs in a fresh non-interactive shell on the server. Its output and exit code
   come back; a command that outlasts its wait is stopped.

## Safeguards

- **Secrets never leave the main process.** Rows say only that a password or passphrase is
  saved. The tools cannot create or edit a connection, so no secret passes through a model.
- **Host keys are trusted on first use** and a changed key is refused, before any sign-in
  is attempted, until the user forgets the saved key (the card's "Forget host key").
- **In chat, `ssh_run` is a command tool**: [CommandCallAssessor](../../core/llm-server/chat/approval/CommandCallAssessor.md)
  judges its command line as a POSIX shell line, so a read-only command runs without a card,
  a change asks, a mass-destructive one asks even after "allow for this run", and a forbidden
  one is refused.
- **The tools are host-only** ([HostOnlyTools](../../core/llm-server/chat/router/HostOnlyTools.md)):
  a turn run for a paired client, the web app or the local API never gets them.
- External MCP clients and REST clients are behind the gateway's own access rules; each tool
  can be switched off under Settings, API & MCP.

## Dependency

[ssh2](https://github.com/mscdex/ssh2) 2.x (MIT, in the app's `package.json`), used as a pure
JavaScript client: its optional native bindings are not built. Its `Server` class is what the
tests run a real SSH server with.

## Not built

File transfer (SFTP), port forwarding, jump hosts, an interactive shell in a terminal tab, and
reading `~/.ssh/config` or `~/.ssh/known_hosts`.
