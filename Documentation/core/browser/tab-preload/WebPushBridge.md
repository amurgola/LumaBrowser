# WebPushBridge

`core/browser/tab-preload/WebPushBridge.js`

The isolated-world half of the page's Push API: hears the main-world script's
requests ([WebPushPageScript](WebPushPageScript.md)), asks the main process
and posts each answer back to the page. Started by
[TabPreload](TabPreload.md). CommonJS.

## Methods

- `new WebPushBridge(ipcRenderer, window).listen()`: on a `message` event
  whose data carries `REQUEST_KEY`, invokes the channel of its operation
  (`CHANNELS`: `subscribe`, `getSubscription`, `unsubscribe`, the same names
  [WebPushIpcHandlers](../../web-push/WebPushIpcHandlers.md) registers) with
  the request's arguments, then posts `{ [REPLY_KEY]: true, id, ...answer }`.
  A call that fails is answered as an unavailable push service
  (`AbortError`).
- `WebPushBridge.requestOf(event)`: the request, or null for any other
  message and for an operation that does not exist. Arguments that are not an
  object become an empty one.

The page cannot name the site it asks for: the main process reads the origin
from the calling frame.
