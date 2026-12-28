# PasswordUsers

`extensions/password-auth/PasswordUsers.js`

The people who may sign in with a username and password: each with a display
name, the realms the password opens and the stored hash
([PasswordHash](PasswordHash.md)). Kept under `users` in the extension's
settings; a listing never carries the hash or the salt.

## Methods

- `new PasswordUsers(db, { realms })`: `db` is the extension's
  [DatabaseService](../../core/database/DatabaseService.md); `realms` lists the
  realm names a password may open, the first being the default.
- `list()`: `[{ id, username, name, realms, createdAt }]`. A stored value that
  is not a list reads as no users.
- `add({ username, password, name, realms })`: `{ success: true, user }`, or
  `{ success: false, error }` for a bad or taken username, a short password, or
  `realms` that hold no known realm. The name falls back to the username and is
  cut at 80 characters. Without `realms` the user gets the default one; unknown
  realms beside a known one are dropped.
- `setPassword(id, password)`: replaces the hash; the same reply shape. Sessions
  already signed in go on working.
- `remove(id)`: `{ success: true }`, or `No such user.`. The user's sessions end
  with it, since [PasswordVerifier](PasswordVerifier.md) no longer resolves
  them.
- `byUsername(username)`, `byId(id)`: the stored record, hash included, or
  `null`. For the verifier only.
- `PasswordUsers.cleanUsername(username)`: trimmed and lower-cased, so usernames
  ignore case.
- Limits: a username is 1 to 64 letters, digits, dots, dashes or underscores,
  starting with a letter or digit; a password has at least 8 characters
  (`MIN_PASSWORD_LENGTH`).
