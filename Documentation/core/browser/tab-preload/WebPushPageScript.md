# WebPushPageScript

`core/browser/tab-preload/WebPushPageScript.js`

Builds the page script that gives a site a working Push API. Embedded by
[MainWorldScript](MainWorldScript.md). Electron's own `pushManager.subscribe`
always fails ("push service not available"); this replaces `subscribe` and
`getSubscription` with ones that ask the app, which holds the real
subscription ([WebPushService](../../web-push/WebPushService.md)). CommonJS.

## Methods

- `WebPushPageScript.build()` returns the source of an expression that runs at
  once in the page's main world. It does nothing on a page without
  `PushManager`.
- `REQUEST_KEY`, `REPLY_KEY`: the `window.postMessage` markers shared with
  [WebPushBridge](WebPushBridge.md).

## What the script does

- A `PushManager` does not say which registration it belongs to, so the
  `ServiceWorkerRegistration.prototype.pushManager` getter is wrapped to
  remember each manager's scope.
- `subscribe(options)` posts `{ op: 'subscribe', args: { scope,
  applicationServerKey } }` with the key as base64url text (a string, an
  ArrayBuffer or a typed array is accepted) and resolves a subscription.
  Without a key it rejects with `NotSupportedError` and asks nothing.
- `getSubscription()` resolves the stored subscription or null.
- The subscription is made on `PushSubscription.prototype`, so `instanceof`
  holds, with `endpoint`, `expirationTime` (null), `options`, `getKey('p256dh'
  | 'auth')`, `toJSON()` (`{ endpoint, expirationTime, keys }`, what a site
  sends to its server) and `unsubscribe()`.
- A refusal is raised as a `DOMException` with the name and message the app
  answered.
- A reply is accepted only from this window and only for a request that is
  still waiting.

`permissionState()` is left alone: Electron answers it from the notification
permission.
