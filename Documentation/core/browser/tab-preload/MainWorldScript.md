# MainWorldScript

`core/browser/tab-preload/MainWorldScript.js`

Builds the page script the tab preload runs in the page's MAIN world: the window.chrome and passkey shims, then the Notification and `ServiceWorkerRegistration.prototype.showNotification` overrides that report every notification with `window.postMessage`. CommonJS, joined into the sandboxed web tab preload at boot by [PreloadBundle](PreloadBundle.md), so it may require only relative files and no Node APIs.

## Methods

- `MainWorldScript.build(chromeShim, passkeyShim)` returns the script source.
  It never throws into the page (errors go to the page console as
  `[luma-inject] main-world patch failed:`), runs once per page
  (`window.__lumaMainWorldPatched`), wraps `window.Notification` in a subclass
  whose constructor reports `{ title, body, icon, badge, tag,
  requireInteraction, silent, data, source: location.hostname, url:
  location.href }` only while the native permission is granted, wraps
  `ServiceWorkerRegistration.prototype.showNotification` (when the page has
  it) to report the same payload (also only when granted) before calling the
  native method, and reports service-worker `{ type: 'notification' }`
  messages the same way.
- Permission state: Electron only knows granted or denied, so a site with no
  answer would read as denied and never ask. `Notification.permission`
  returns `'granted'`, else `'default'` until a `requestPermission()` from
  this document comes back denied (then `'denied'`). `requestPermission`
  goes to the native one (which reaches PermissionManager's prompt) and also
  calls the legacy callback. `navigator.permissions.query({ name:
  'notifications' })` reports `'prompt'` in the same `'default'` case. The
  wrapper is a `Proxy` over the native method, set on `Permissions.prototype`
  where the browser keeps it: `toString` on it gives
  `function () { [native code] }` and `navigator.permissions` gains no own
  property. The plain function it replaced (2026-12-29) printed this script's
  source to any page that asked, which bot checks do.
- App badge: `Navigator.prototype.setAppBadge` and `clearAppBadge` (when the
  page has them) become calls that resolve and do nothing. Electron passes a
  page's badge straight to the app's taskbar icon, so Proton Mail's unread
  count showed there as a number ("76", 2026-12-04) with nothing saying which
  tab set it and no way to clear it. `disableBlinkFeatures: 'Badging'` was
  tried first and does not remove the API in Electron 45. A service worker
  calling `navigator.setAppBadge` itself is not covered.
- Desktop service down: while the OS notification service does not answer
  (`window.__lumaNativeNotifications()` returns false, see
  [NativeNotificationGate](../notifications/NativeNotificationGate.md)), a
  granted `new Notification()` is reported and the page gets a quiet stand-in
  instead of a native one. The stand-in is an `EventTarget` with the same
  fields, `on*` handlers and a no-op `close()`. A granted `showNotification` is
  reported and resolves without calling the native method. A missing or
  throwing check counts as available. A native notification would freeze the
  app's main thread in libnotify.
- `MainWorldScript.NOTIFY_KEY` = `'__lumaNotificationIntercept'`, the message marker.
- `MainWorldScript.NATIVE_CHECK` = `'__lumaNativeNotifications'`, the
  isolated-world function the check calls.

## Why the main world

The preload runs with contextIsolation, so assigning `window.Notification` in
the preload's isolated world changes a binding page scripts never see (the
"test webhook works but real sites are never intercepted" bug). Identity
(UA, userAgentData) is not patched here: the identity layer sets it natively.
This is the contract the notification-interceptor relies on: page
notifications reach `notification-intercepted`, then the shell's
`window.handleNotification(data, tabId)`.

## Service-worker notifications

Gmail, Outlook and Teams raise most notifications through
`registration.showNotification(...)` from page scripts; the prototype wrap
catches those. A notification a worker shows by itself (on a push, no page
involved) never passes through the page; those are reported from inside the
worker by [web-push-worker-preload.js](../../web-push/web-push-worker-preload.md).

## Web Push

After the overrides and the ClickUp script, the script embeds
[WebPushPageScript](WebPushPageScript.md), which makes
`pushManager.subscribe` and `getSubscription` work (Electron's own always
fail). Its failure never breaks the rest of the script.

## ClickUp

ClickUp only shows notifications through Web Push, from its service worker,
so neither override ever sees them. They arrive through
[WebPushService](../../web-push/WebPushService.md). The script also still
embeds [ClickUpSocketScript](ClickUpSocketScript.md), the older route, which
on clickup.com reports notifications from the app's websocket.
