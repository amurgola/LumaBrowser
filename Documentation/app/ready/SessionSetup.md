# SessionSetup

`app/ready/SessionSetup.js`

Session-wide browser policy once the app is ready.

## Methods

- `new SessionSetup(ctx, { log? })`.
- `applyPolicies()`: [ChromeIdentity](../../core/browser/ChromeIdentity.md)`.applyToSession`
  on the default session; the DNS provider from `core.network.dnsProvider`
  ([DnsResolver](../../core/shell/DnsResolver.md)`.applyProvider`, never for
  `default`); one [PermissionManager](../../core/browser/PermissionManager.md)
  (installed as the shared instance) on the default session and `persist:main`,
  resolving tabs (and the window each is drawn in, and the tab showing a site) through the TabViewManager;
  and one [NativeNotificationGate](../../core/browser/notifications/NativeNotificationGate.md)
  (installed as the shared instance, started on the Electron module) with a
  [NotificationDaemonProbe](../../core/browser/notifications/NotificationDaemonProbe.md),
  so desktop notifications never wait on an OS notification service that does not answer.
- `hookSessions()`: every later `session-created` gets the enabled Chrome
  extensions and adblock rules (once those services are `ready`) and the
  [InternalBearerInjector](InternalBearerInjector.md); the default session and
  `persist:main`, which already exist, get the injector directly.

## Why

Permissions deny by default and prompt for camera and microphone, remembering
per-site answers. Sec-Fetch-* headers are deliberately not forced: Chromium's
own per-request values are right, and pinning them made subresources look
impossible for a real browser.

`hookSessions()` has [HttpAuthPrompts](../../core/browser/http-auth/HttpAuthPrompts.md) listen on the app for HTTP
authentication, whatever the session.

## Extension worker preload

`hookSessions()` also attaches the chrome extension
[ShimBridge](../../core/chrome-extensions/bridge/ShimBridge.md) to the default
and `persist:main` sessions, and `_onSessionCreated` attaches it to every later
session before extensions load into it. The preload has to be registered well
ahead of the first `loadExtension`: registered just before it, the worker that
load starts misses it.

## New tab page

`luma://newtab` is served on persist:main and every session created later (`NewTabPage.attach` with `net.fetch`).

## Local model for web pages

`_offerLocalModel(sess)` hands persist:main (in `hookSessions()`) and every session created later to
[PromptApiService](../../core/prompt-api/PromptApiService.md)`.attachSession`, which registers the web Prompt API
handler on it when the user has switched "Local model for web pages" on. Nothing happens without a
`promptApiService`.

In-memory sessions (private windows, `isPersistent()` false) get no Chrome extensions or extension worker bridge.

The `luma:` pages (new tab, terminal) are attached to each session through `LumaPages.attach`.

## Web Push

`_offerWebPush(sess)` hands persist:main (in `hookSessions()`) and every session created later to
[WebPushService](../../core/web-push/WebPushService.md)`.attachSession`, which skips private windows.
`_relayPushNotifications()` (once, in `hookSessions()`) passes each `notification` the service emits to
`tabViewManager.relayWorkerNotification`, so a notification a site's service worker shows on a push arrives on that
site's tab like any other. Nothing happens without a `webPushService`.
