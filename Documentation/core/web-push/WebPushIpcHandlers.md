# WebPushIpcHandlers

`core/web-push/WebPushIpcHandlers.js`

IPC controller for the Push API a tab's page uses. Routes only; the logic is
in [WebPushService](WebPushService.md). Called by
[WebPushBridge](../browser/tab-preload/WebPushBridge.md) in the tab preload;
registered by [CoreIpcRegistrar](../../app/ipc/CoreIpcRegistrar.md). CommonJS.

## Methods

- `new WebPushIpcHandlers(service)`.
- `register()` handles (`CHANNELS`):
  - `web-push:subscribe({ scope, applicationServerKey })` ->
    `service.subscribe`
  - `web-push:get-subscription({ scope })` -> `service.subscriptionFor`
  - `web-push:unsubscribe({ scope })` -> `service.unsubscribe`
- `WebPushIpcHandlers.siteOf(event, request)`: who is asking. `webContents`
  and `session` are the sender's, and `origin` is the calling frame's own
  (`event.senderFrame.origin`), never one the page names. Only `scope` and
  `applicationServerKey` come from the page, as text.
- `WebPushIpcHandlers.answer(call)`: `{ ok: true, value }`, or `{ ok: false,
  name, message }`. An IPC rejection would lose the error's name, which the
  page script raises as a `DOMException`. A [WebPushError](WebPushError.md)
  keeps its name and message; any other failure reads as `AbortError` with a
  fixed message, so nothing internal reaches a page.
