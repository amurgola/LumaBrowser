# AcceptChStore

`core/browser/identity/AcceptChStore.js`

Remembers which client hints each origin asked for with `Accept-CH` on a
top-level navigation, the way Chrome persists them, so
[ClientHintHeaders](ClientHintHeaders.md) can send the high-entropy
User-Agent hints a site requested.

## Methods

- `AcceptChStore.recordResponse(details)`: `details` is an Electron
  webRequest response (`url`, `resourceType`, `responseHeaders`). Only a
  `mainFrame` response on a secure origin (https, or http on localhost,
  127.0.0.1 or [::1]) counts. A response with `Accept-CH` replaces the origin's
  list (an empty header clears it); one without the header leaves it alone.
  Names are kept lowercase.
- `AcceptChStore.requestedFor(details)`: `details` is an Electron webRequest
  request (`url`, `resourceType`, `frame`). The set of hint names the
  request's origin asked for, but only when that origin is also the top-level
  page of the frame behind the request: the navigation itself, or the top frame
  of a subframe navigation, subresource or fetch (`frame.top.url`). A request
  with no frame behind it (a service worker's or another worker's fetch) gets an
  empty set whatever its referrer, so it keeps only the low-entropy hints, as
  before Accept-CH support: Edge 158 sent a service worker's fetch no hints at
  all. Whether Chrome sends that fetch the low-entropy hints is unconfirmed and
  left as it was.
- `AcceptChStore.clear()`: forgets everything (tests).

## Why

Electron has no client hints store (Chrome's `ClientHintsControllerDelegate`),
so it ignores `Accept-CH` and never sends a high-entropy hint, which no real
Chrome does. Facebook, for one, asks for the full version list, the platform
version and the model on every page.

Chrome sends a third party the hints only when the page delegates them with
Permissions-Policy; this store does not model delegation, so third parties get
none, which errs toward sending less. A page whose Permissions-Policy disables a
hint it also lists in `Accept-CH` is not modelled either.

The store lives in memory: after a restart the first navigation to a site goes
without the hints until its response arrives again (Chrome keeps them on disk).

`InternalBearerInjector.attach` feeds it from `session.webRequest.onResponseStarted`
(the adblocker owns `onHeadersReceived`, and Electron allows one listener per event).
