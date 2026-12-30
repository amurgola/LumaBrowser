# HttpAuthLogins

`core/browser/http-auth/HttpAuthLogins.js`

The saved logins the HTTP sign-in prompt may offer, read from the [VaultService](../../vault/VaultService.md).

## Methods

- `offersFor(url)` -> `{ logins: [{ id, username, host, related }], locked }`, never a password. `locked` is true only
  when the site has saved logins and the vault needs its master password first.
- `credentials(url, loginId)` -> `{ username, password }`, or null when that login may not be used on that page now.
  The site is matched again here. It counts as a use of the login and keeps the vault unlocked.

## Rules

Which logins belong to a site is [VaultSites](../../vault/VaultSites.md) (exact or related, never another site). Two
rules are stricter than the page autofill: nothing over plain HTTP, even a login saved for that HTTP address, and
nothing while the vault is locked (page autofill works on a locked vault, see [VaultLock](../../vault/VaultLock.md)).
