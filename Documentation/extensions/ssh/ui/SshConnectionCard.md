# SshConnectionCard

`extensions/ssh/ui/SshConnectionCard.js`

One saved SSH connection as a ResonantJs row template (`sshConnection`) and the row it is
drawn from.

- `row(connection)` -> `{ key, id, connection, name, connected, busy, toggleLabel,
  statusLabel, statusTone, authLabel, target, hostKeyLine, error, hostKeyChanged }`:
  the status badge (`Connected` ok, `Connecting…` warn, `Error` bad, `Not connected` muted),
  the sign-in chip (`key file`, `password`, `ssh-agent`), `user@host:port`, the line
  `Host key SHA256:...` once a key is trusted, and the last error. `connection` keeps the
  record for Edit.
- `markConnecting(row)`: the row while its connection is being dialled, before the reply
  brings the real state.
- Buttons: Connect or Disconnect (disabled while connecting), Edit, Forget host key (drawn
  only when the last dial was refused for a changed host key), Remove.
- `TEMPLATES`, `STATUS_LABEL`, `STATUS_BADGE`, `AUTH_LABEL`.
