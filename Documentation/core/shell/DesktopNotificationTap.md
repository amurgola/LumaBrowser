# DesktopNotificationTap

`core/shell/DesktopNotificationTap.js`

One seam over every desktop notification the main process shows. `app/AppBootstrap.js` wraps Electron's
`Notification.prototype.show` once at boot; whoever posts a notification (the app's
[DesktopNotice](../../app/events/DesktopNotice.md), tab attention, approvals, page watches, the Hub's DesktopAlert,
desktop integration, site APIs) still shows it exactly as before, and in-process listeners hear it afterwards.
Network Sharing relays them to signed-in phones
([HostAlertSources](../network-sharing/host/events/HostAlertSources.md)).

## Methods (static)

- `install(Notification)`: wraps `prototype.show` (calls the original first, then tells listeners). Returns false
  for a missing class or a second install of the same class.
- `listen(listener)`: `listener({ title, subtitle, body })` (strings, empty when unset, read from the Electron
  instance properties) after each notification shown; returns the unsubscribe. A throwing listener is ignored.

## Why one seam

Tab attention (`core/browser/TabAttention`), approvals (`ApprovalAttention`), the page-change-detector's
`DesktopNotifier`, desktop integration's ask, file actions and hotkeys, the Hub's `DesktopAlert`, site APIs'
`SignedOutNotice` and the app's `DesktopNotice` all end in `new Notification(...).show()`. Wrapping that once covers
them all, and any later caller, without editing each one.
