# TabNotificationRelay

`core/browser/tab-view/TabNotificationRelay.js`

Forwards a web notification intercepted in a tab's preload (main-world
`Notification` override, sent over `notification-intercepted`) to the chrome and
to in-process listeners.

## Methods

- `new TabNotificationRelay({ registry, channel, emitter })`.
- `relay(senderWebContents, notificationData)`: resolves the tab from the sender
  (dropped when it is not a tab, such as a real popup window), sends
  `notification-intercepted { tabId, notificationData }` to the chrome, and emits
  `notification { tabId, notificationData, tab: { id, partition, title, url, keepAlive, hidden } }`
  on the TabViewManager (NotificationSource triggers). A throwing listener never
  breaks the renderer path.
- `relayFromWorker(session, scope, notification)`: a notification a site's
  service worker showed by itself, on a push
  ([WebPushService](../../web-push/WebPushService.md)). It is placed on the tab
  of that session showing the scope's origin (a persisted tab first) and relayed
  as if that tab's page had raised it, with `source` (the tab's hostname) and
  `url` (the tab's address) added. Returns false, relaying nothing, when no such
  tab is open or when the site may not notify
  ([PermissionManager](../PermissionManager.md)`.check`; allowed when no manager
  is installed).
