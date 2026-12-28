# VerifiedPasswords

`extensions/password-auth/VerifiedPasswords.js`

Remembers, for this run only, which password each user last proved, as a keyed
digest. [PasswordVerifier](PasswordVerifier.md) asks it before running the slow
hash.

## Methods

- `new VerifiedPasswords({ key })`: `key` signs the digests (HMAC-SHA-256); 32
  random bytes by default. It lives in memory only, so a digest is worth nothing
  outside this process.
- `remembers(user, password)`: whether this is the password `user` last proved.
  False once the user's stored hash has changed.
- `remember(user, password)`: keeps the digest of a password that has just
  matched, one per user.

## Why

HTTP Basic auth sends the username and password with every request, and each
scrypt check holds the main process for tens of milliseconds. Only a right
password is remembered, so a wrong one still pays for the full hash.
