# HttpAuthChallenge

`core/browser/http-auth/HttpAuthChallenge.js`

One question the sign-in prompt puts to the user, with every request that waits on its answer.
Made by [HttpAuthPrompts](HttpAuthPrompts.md).

## Methods

- `new HttpAuthChallenge({ requestId, tabId, details, authInfo, refused })`: `details` and `authInfo` come from
  Electron's `login` event.
- `HttpAuthChallenge.keyOf(authInfo)`: who asks and for which area (proxy or site, scheme, host, port, realm).
- `host`: the site's host, with its port when it is not the usual one; a proxy always has its port.
- `insecure`: the site is on plain HTTP. Always false for a proxy, whose own connection is not known here.
- `siteUrl`: the page saved logins are matched against; null for a proxy.
- `addRequest(callback, { forNavigation })`, `signIn({ username, password })`, `cancel()`: every waiting request is
  answered once; cancel passes no credentials, so Chromium shows the site's own 401 page.
- `HttpAuthChallenge.cleanRealm(realm)`: the realm is the site's own text, so control, format and direction characters
  and runs of spaces become one space, and it is cut to `MAX_REALM` (120) characters. The host name is never cut (its
  end says whose site it is): it wraps, and the card scrolls when the window is too low.
