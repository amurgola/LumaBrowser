# ClientHintHeaders

`core/browser/identity/ClientHintHeaders.js`

Rewrites the User-Agent Client Hint headers of an outgoing request to match
[ChromeIdentity](../ChromeIdentity.md).

## Methods

- `ClientHintHeaders.rewrite(headers, request = null)` mutates and returns `headers`:
  - every existing User-Agent hint (`sec-ch-ua`, `sec-ch-ua-mobile`,
    `sec-ch-ua-platform` and the high-entropy ones) is removed, in any casing;
  - `Sec-CH-UA`, `Sec-CH-UA-Mobile`, `Sec-CH-UA-Platform` are always set;
  - a high-entropy hint (`full-version-list`, `full-version`,
    `platform-version`, `arch`, `bitness`, `model`, `wow64`, `form-factors`) is
    emitted, as `Sec-Ch-Ua-...`, when the request already carried it or when
    `request` (the Electron webRequest details) is one
    [AcceptChStore](AcceptChStore.md) says the site asked for it on;
  - the hints are written as one block in Chrome's order (`CHROME_ORDER`), at
    the place of the first old hint, else ahead of `Upgrade-Insecure-Requests`
    or `User-Agent` (`ANCHORS`), else at the end.
  Non-object input is returned untouched. Without `request` (the chat's safe
  fetch) only hints already present are re-emitted.

## Why

Chromium only sends high-entropy hints after a server opts in via `Accept-CH`;
volunteering one would itself be a tell. Electron keeps no Accept-CH store, so
it never sends them at all: a site such as Facebook that asks for
`Sec-CH-UA-Full-Version-List`, `Sec-CH-UA-Platform-Version` and
`Sec-CH-UA-Model` saw a "Chrome" that ignored the request while its JavaScript
(`getHighEntropyValues`) answered. The store fills that gap for the UA hints.

The hints used to be appended after every other header; Chrome writes them
first, so the block now takes Chrome's place and order.

Electron allows one `onBeforeSendHeaders` listener per session, so this is
called from the shared hook in
[InternalBearerInjector](../../../app/ready/InternalBearerInjector.md) rather
than registering its own.
