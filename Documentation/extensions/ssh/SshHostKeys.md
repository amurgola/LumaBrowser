# SshHostKeys

`extensions/ssh/SshHostKeys.js`

The host keys the user's SSH connections have trusted: one fingerprint per host and port,
as one object under the settings key `ssh.hostKeys`
(a [SettingsValueStore](../../core/database/SettingsValueStore.md); a corrupt value reads as
no keys).

## Rule

Trust on first use, as OpenSSH's `StrictHostKeyChecking=accept-new`: a host seen for the
first time is trusted and remembered; a host whose key later differs is refused until the
user forgets the saved key. The check runs before the sign-in, so a server that is being
impersonated never receives a password.

## Methods

- `new SshHostKeys(rawDb)`.
- `verify(host, port, key)` (`key`: the raw host key Buffer) ->
  `{ trusted, fingerprint, expected }`. A first key is saved and trusted; the same key is
  trusted; a different key is not trusted, `expected` is the saved fingerprint and the saved
  one stays.
- `fingerprintOf(host, port)`: the saved fingerprint, or null. Hosts compare without regard
  to case; another port is another host.
- `forget(host, port)`: true when a key was saved.
- Static `fingerprint(key)`: `SHA256:<base64 of the SHA-256, no padding>`, the form
  `ssh-keygen -lf` prints, so the user can compare it with the server's own.
