# ServiceWorkerPushDelivery

`core/web-push/ServiceWorkerPushDelivery.js`

Hands a received push to the site's service worker as a real push event,
through the DevTools command Chromium keeps for that
(`ServiceWorker.deliverPushMessage`). The command starts a stopped worker the
way a browser's push service would, with no page open, and the event is
trusted, so the site's own handler runs unchanged. Used by
[WebPushService](WebPushService.md). CommonJS.

Each session gets one helper: a page-less `WebContentsView` on `about:blank`
whose debugger issues the command and follows the session's registrations
(`ServiceWorker.workerRegistrationUpdated`). It is not a tab and never shows.

## Methods

- `new ServiceWorkerPushDelivery({ createHelper, wait, log })`.
  `createHelper(session)` returns `{ webContents }`.
- `deliver(session, { origin, scope, data })` resolves true once the worker
  was handed the push, false when the session holds no registration for the
  scope. Registrations are reported just after the helper enables the domain,
  so the first push a helper handles waits up to `REGISTRATION_WAIT_MS` (3 s)
  for the one it is for.
- `dispose()`: detaches and closes every helper.

A helper that goes away on its own, or fails to start, is dropped; the next
push starts a new one.

## Verified

On 2026-12-11 in an off-screen instance of Electron 45.3.2: the push event
arrived with `isTrusted` true, both with the page open and with the page
closed and the worker stopped.
