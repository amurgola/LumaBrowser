# SshSession

`extensions/ssh/SshSession.js`

One live SSH connection over an ssh2 client.

## Methods

- `new SshSession({ client, onClosed })`: `client` is an ssh2 `Client` not yet connected;
  `onClosed(session)` is called once when an opened connection ends. Public field `error`:
  the last error the client reported, or null.
- `open(options)` (from [SshConnectOptions](SshConnectOptions.md)): resolves once the server
  has accepted the sign-in. Rejects with the reason when the client reports an error first
  (the socket is then closed), when the socket closes first
  (`The connection closed before sign-in finished`), or when `connect()` itself throws (an
  encrypted key without its passphrase). An SSH disconnect message's `description` is
  preferred over its `message`. With `options.tryKeyboard`, every keyboard-interactive
  prompt is answered with `options.password`.
- `run(command, { timeoutMs })`: [SshCommandRun](SshCommandRun.md)'s result.
- `close()`: ends the client.

An error on an open connection is kept in `error` as the reason for the close that follows
it; [SshConnectionManager](SshConnectionManager.md) shows it on the row.
