# PasswordHash

`extensions/password-auth/PasswordHash.js`

Turns a password into what is stored (a random salt and its scrypt hash) and
checks a typed password against it. The password itself is never kept.

## Methods

- `PasswordHash.create(password, salt)`: `{ salt, hash }`, both base64. The salt
  is 16 random bytes by default, so the same password hashes differently each
  time; the hash is 32 bytes.
- `PasswordHash.matches(password, record)`: whether the password gives the
  record's hash, compared with `crypto.timingSafeEqual`. An empty or non-string
  password, or a record with a missing or malformed half, matches nothing.

Both use `crypto.scryptSync` with Node's default cost, which holds the main
process for tens of milliseconds;
[VerifiedPasswords](VerifiedPasswords.md) keeps that from happening on every
request.
