# SecretCompare

`core/shared/auth/SecretCompare.js`

Compares a presented secret with the expected one in constant time, so a wrong
guess does not tell how much of it was right. The app's token, key and PIN
checks go through it.

## Methods

- `SecretCompare.equal(given, expected)`: true when both are strings with the
  same UTF-8 bytes (`crypto.timingSafeEqual`). Anything but two strings is
  unequal. A length mismatch still runs one comparison before failing.
- `SecretCompare.find(entries, given, secretOf)`: the first entry whose
  `secretOf(entry)` equals `given`, or `null`. The search stops at the first
  match.

Two empty strings are equal, so a caller whose expected secret may be empty
checks for that itself.
