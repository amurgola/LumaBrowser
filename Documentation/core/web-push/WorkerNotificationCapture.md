# WorkerNotificationCapture

`core/web-push/WorkerNotificationCapture.js`

The main-process end of
[web-push-worker-preload.js](web-push-worker-preload.md): registers that
preload in a session and hears each of its service workers report the
notifications it shows. Used by [WebPushService](WebPushService.md). CommonJS,
an `EventEmitter`.

## Methods

- `new WorkerNotificationCapture({ log })`.
- `attach(session)`: once per session. Registers the preload
  (`session.registerPreloadScript`, type `service-worker`, `matches` limited to
  http and https scopes (`WEB_MATCHES`), so extension workers never get it) and, on each
  `running-status-changed`, pairs the worker with its IPC channel
  (`CHANNEL`, `web-push:worker-notification`). A worker is wired once. Only
  workers with an http or https scope are wired. Each wired worker also gets a
  handler for `'notifications:native-available'`, answered by
  [NativeNotificationGate](../browser/notifications/NativeNotificationGate.md)`.available()`.

## Events

- `notification`: `{ session, scope, notification }`.

Electron runs worker preloads only in sandboxed processes, so an app started
with `--no-sandbox` reports nothing.
