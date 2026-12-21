# web-push-worker-preload.js

`core/web-push/web-push-worker-preload.js`

Service worker preload of every tab session, registered by
[WorkerNotificationCapture](WorkerNotificationCapture.md). Reports each
notification a site's worker shows, which is how a pushed notification reaches
the app: the page-side overrides in
[MainWorldScript](../browser/tab-preload/MainWorldScript.md) only see
notifications raised from a page. Sandboxed, so it requires nothing but
electron.

Electron runs the preload in a realm of its own. It exposes a reporter to the
worker's world (`contextBridge.exposeInMainWorld`) and places the wrap there
with `contextBridge.executeInMainWorld`:
`ServiceWorkerRegistration.prototype.showNotification` first reports `{ title,
body, icon, badge, tag, requireInteraction, silent, data }` over
`web-push:worker-notification`, then calls the original with the site's own
arguments. `data` goes through JSON, so only what can cross to the main
process is sent (null otherwise). A reporter that fails never breaks the
site's notification.

While the desktop notification service does not answer, the notification is
reported but not shown. The wrap first asks
`self.__lumaWorkerNativeNotifications()`, which is
`ipcRenderer.invoke('notifications:native-available')`, answered by
[WorkerNotificationCapture](WorkerNotificationCapture.md) from
[NativeNotificationGate](../browser/notifications/NativeNotificationGate.md).
On `false` it resolves without calling the original. Without `invoke`, or when
the ask fails, it shows the notification as before.

It is registered for http and https scopes only, so extension workers do not
get it.
