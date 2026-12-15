# WebPushService

`core/web-push/WebPushService.js`

Web Push for the sites in tabs. Electron ships no push service, so a page's
`pushManager.subscribe` fails with "push service not available" and a site
that only notifies through push (ClickUp) never notifies. This service gives
such a page a real subscription on Google's push service, the one Chrome uses,
receives the pushes sent to it, and hands each one to the site's service
worker. The notification that worker shows comes back out as an event, which
[SessionSetup](../../app/ready/SessionSetup.md) places on the site's tab.
CommonJS, an `EventEmitter`.

Nothing contacts Google until a site that may notify subscribes.

## The path of a push

1. A page calls `registration.pushManager.subscribe({ applicationServerKey })`.
   [WebPushPageScript](../browser/tab-preload/WebPushPageScript.md) asks the
   app through [WebPushBridge](../browser/tab-preload/WebPushBridge.md) and
   [WebPushIpcHandlers](WebPushIpcHandlers.md).
2. `subscribe` checks the request, checks this install in as a device
   ([GooglePushDevice](GooglePushDevice.md)), logs the device in
   ([GooglePushConnection](GooglePushConnection.md)), registers one
   subscription for the site and stores it
   ([PushSubscriptionStore](PushSubscriptionStore.md)). The page gets a
   standard endpoint and public keys and sends them to its own server.
3. The site's server posts a Web Push to the endpoint. It arrives on the
   connection as a `message` naming the subscription.
4. The message is opened with the subscription's keys
   ([PushMessageDecryptor](PushMessageDecryptor.md)) and handed to the site's
   service worker as a real push event
   ([ServiceWorkerPushDelivery](ServiceWorkerPushDelivery.md)).
5. The worker calls `showNotification`, which
   [WorkerNotificationCapture](WorkerNotificationCapture.md) reports. The
   service emits it as `notification`.

## Methods

- `WebPushService.create({ db, mayNotify, log })`: the service over the
  settings db with its real collaborators. Built by
  [FoundationServices](../../app/services/FoundationServices.md).
- `new WebPushService({ store, device, connection, decryptor, delivery,
  capture, mayNotify, now, log, connectTimeoutMs })`. `mayNotify(webContents,
  origin)` says whether the site may show notifications.
- `attachSession(session)`: every tab session comes through here. A session
  that keeps nothing on disk (a private window) is skipped, as push is in
  Chrome's incognito. The session is remembered by `partitionOf(session)` and
  given to the capture.
- `start()`: opens the store once and, when it holds subscriptions, opens the
  connection in the background. Called by
  [ReadyPhase](../../app/ready/ReadyPhase.md).
- `subscribe({ webContents, session, origin, scope, applicationServerKey })`
  resolves `{ endpoint, applicationServerKey, keys: { p256dh, auth } }`. One
  subscription per service worker registration (session plus scope): asking
  again returns the same one. Changes run one at a time, so two asks at once
  register once. The device is connected before the subscription is
  registered, because Google only accepts pushes for a subscription made
  while its device is logged in.
- `subscriptionFor({ session, scope })`: the same view, or null.
- `unsubscribe({ session, scope })` resolves whether there was one. It is
  removed from the store and at Google (a failure there is logged), and the
  connection closes after the last one.
- `idle()`: resolves once every change is stored. `dispose()`: closes the
  connection and the delivery helpers. Both run in
  [ShutdownSequence](../../app/shutdown/ShutdownSequence.md).
- `WebPushService.pageView(subscription)`: what a page may know. The private
  key never leaves the main process.
- `WebPushService.partitionOf(session)`: the session's `storagePath`, which
  names its partition across runs; null for an in-memory session.

## Refusals

`subscribe` rejects with a [WebPushError](WebPushError.md) before anything is
sent when:

- the session is a private window, the page is not secure (https, or http on
  localhost), or there is no valid `applicationServerKey` (a 65 byte P-256
  point, base64url): `NotSupportedError`;
- the scope is not under the calling origin, or the registration is already
  subscribed with a different key: `InvalidStateError`;
- the site may not notify: `NotAllowedError`.

A push service that cannot be reached within `CONNECT_TIMEOUT_MS` (20 s), or a
check-in that fails, rejects with `AbortError` and Electron's own wording
("Registration failed - push service not available").

## Received pushes

A message is dropped when its subscription is unknown, when its id was already
handled, when it reports dropped messages (`message_type` of
`deleted_messages`), or when its session is not open in this run. One that
cannot be opened is logged and dropped. When the session holds no service
worker registration for the scope any more (the site's data was cleared), the
subscription is given up: removed here and at Google, so the site's server is
told it is gone.

The payload is handed to the worker as UTF-8 text, which is what push senders
use (JSON). A binary payload would not survive that.

## Events

- `notification`: `{ session, scope, notification }`, as captured from the
  worker.

## Limits

- Electron runs service worker preloads only in sandboxed processes. An app
  started with `--no-sandbox` still delivers pushes to the worker but hears no
  notification from it.
- The same holds for a worker that Chromium starts in an unsandboxed process.
  That takes a site sharing its host with one of the app's own unsandboxed
  pages: a local site on `127.0.0.1` can land in the chat tab's process
  (seen in the web-push e2e suite, which is why it serves from `localhost`).
- A worker that calls `pushManager.subscribe` itself (not from a page) still
  gets Electron's failure; only pages are covered.
- The subscription depends on Google's device check-in, an undocumented
  protocol that this install speaks as a Chrome browser would.
