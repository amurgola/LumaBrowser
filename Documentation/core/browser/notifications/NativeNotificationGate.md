# NativeNotificationGate

`core/browser/notifications/NativeNotificationGate.js`

Keeps every native desktop notification away from an OS notification service
that does not answer, as reported by
[NotificationDaemonProbe](NotificationDaemonProbe.md). Installed and started by
[SessionSetup](../../../app/ready/SessionSetup.md) `applyPolicies`. CommonJS.

## Why

On Linux, Electron shows a notification through libnotify, synchronously, on
the main thread. When nothing owns `org.freedesktop.Notifications`, the session
bus tries to start the service and libnotify waits for that start to time out.
On 2026-12-15 plasmashell lost the name, and every notification (a Proton Mail
tab's new mail, for example) froze the whole app: JavaScript stopped, and the
REST gateway and sharing ports stopped accepting connections. That lasted 25 s
to over two minutes each time, and once ended in a forced kill. A live check
with a bare Electron 45 measured one `Notification.show()` at 163 s.

## What it guards

| Path | How |
|---|---|
| Electron `Notification.show()` from the app and add-ons (TabAttention, ApprovalAttention, the Hub's DesktopAlert, desktop integration, page watches, ...) | `Notification.prototype.show` is replaced once per process. While the service does not answer, it returns without showing. |
| A page's `new Notification()` and `registration.showNotification()` | [MainWorldScript](../tab-preload/MainWorldScript.md) asks first, synchronously, through [NotificationForwarder](../tab-preload/NotificationForwarder.md) `exposeNativeCheck` (`ipcRenderer.sendSync` on `AVAILABLE_CHANNEL`). |
| A site's service worker (Web Push) | [web-push-worker-preload.js](../../web-push/web-push-worker-preload.md) asks with `ipcRenderer.invoke`, which [WorkerNotificationCapture](../../web-push/WorkerNotificationCapture.md) answers. |

Pages and workers still report the notification to the app (the in-app dock,
the Hub, triggers); only the desktop popup is skipped.

## Methods

- `new NativeNotificationGate({ probe })`.
- `start({ Notification, ipcMain })`: starts the probe, guards `show` (once,
  marked with `GUARDED`), and answers `AVAILABLE_CHANNEL`
  (`'notifications:native-available'`) for tab pages. Missing parts are skipped.
- `available()`: the probe's answer.
- `NativeNotificationGate.install(gate)`, `current()`, and `available()`,
  which is true when no gate is installed (unit tests, early boot).

Checked live 2026-12-15 against the broken service with `tmp/notify-gate/main.js`,
run off screen with `MODE=gated|ungated xvfb-run -a node_modules/.bin/electron tmp/notify-gate/main.js`.
Gated, a main-process `show()` and a page notification through the real tab
preload each stalled the main thread by at most 1 ms. The page's notification
still reached `notification-intercepted`. Ungated, the main thread stalled
for 163 s.
