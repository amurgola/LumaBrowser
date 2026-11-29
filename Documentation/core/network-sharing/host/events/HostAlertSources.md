# HostAlertSources

`core/network-sharing/host/events/HostAlertSources.js`

Connects the places the host alerts its own user to the sharing event log (through
[HostAlertEvents](HostAlertEvents.md)). Built by `app/services/SharingServices.js` as
`services.sharingAlertSources`; attached by `app/ready/HeavyServices.js` right after extensions activate.

## Methods

- `new HostAlertSources({ publish, listenDashboard, listenDesktop })`: `publish(fields)` is
  `SharingHostService.publishEvent`; `listenDashboard` defaults to
  [DashboardEventBroadcast](../../../shell/extensions/DashboardEventBroadcast.md)`.listen`, `listenDesktop` to
  [DesktopNotificationTap](../../../shell/DesktopNotificationTap.md)`.listen`.
- `attach({ extensionManager, chatRouter })`: each source attaches on its own, so a missing
  extension leaves the others working; calling it again drops the earlier attachment.
  - Notifications extension: `getExtension('notification-interceptor').api.onIngest`.
  - Every extension's Dashboard events (the Hub's alerts and pushed items).
  - `chatRouter.addApprovalPresenter`: a presenter whose `request()` publishes and returns false, so the desktop
    notification and the desktop island still handle the question.
  - Every desktop notification the main process shows (the tap): page watches, tab attention, desktop
    integration, site APIs and the app's own notices, through `HostAlertEvents.desktopNotification`.
- `detach()`.

## Not covered

Chat background tasks: when one finishes the host starts a wake-up turn in the chat but shows no desktop
notification, so there is nothing to mirror (and sharing clients do not follow host turns, see GuestTurnDispatch).
