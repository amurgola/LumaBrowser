# SshConnectionForm

`extensions/ssh/ui/SshConnectionForm.js`

The add/edit form of the "SSH" tab, markup bound to the view's `form` draft: name, host, port,
username, "Sign in with" (a private key file, a password, the running ssh-agent) and that
method's fields. Every sign-in group stays drawn, so a method switch keeps what was typed in
the others.

- `draft(connection | null)`: the record's values (or a blank connection's: port 22, key
  sign-in) as the text the fields show; `id` is null while adding. The secret fields always
  start empty: a saved secret is never sent back to the form, and its field's placeholder
  says "Saved. Leave empty to keep it.".
- `collect(draft)` -> `{ patch }` or `{ error }`: `Name is required.`, `Host is required.`,
  `Username is required.`, `A private key file is required.` (key sign-in),
  `A password is required.` (password sign-in with none typed and none saved). The patch
  holds `name, host, port, username, authMethod`, plus `privateKeyPath` for a key, and a
  `passphrase` or `password` only when one was typed, so an empty secret field keeps what is
  saved.
- `saveLabel(connection)`: `Save` or `Add connection`.
