# WebPushError

`core/web-push/WebPushError.js`

A Web Push failure a page is told about. `name` is the `DOMException` name the
Push API uses for it, which
[WebPushPageScript](../browser/tab-preload/WebPushPageScript.md) raises under
that same name. Thrown by [WebPushService](WebPushService.md), shaped for IPC
by [WebPushIpcHandlers](WebPushIpcHandlers.md). CommonJS.

- `new WebPushError(name, message)`.
- Names: `NOT_ALLOWED` (`NotAllowedError`), `INVALID_STATE`
  (`InvalidStateError`), `NOT_SUPPORTED` (`NotSupportedError`), `ABORTED`
  (`AbortError`).
