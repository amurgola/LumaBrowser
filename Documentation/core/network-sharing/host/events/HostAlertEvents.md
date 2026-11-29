# HostAlertEvents

`core/network-sharing/host/events/HostAlertEvents.js`

Turns what the host alerts its own user about into [SharingEventLog](SharingEventLog.md) fields. Each returns
`{ kind, title, body, path, owner? }` or null for noise.

| Method | Kind | Source | Path |
|---|---|---|---|
| `intercepted(notification)` | `notification` | a web notification the Notifications extension ingested | `/dashboard-ui/` |
| `hubEvent(extId, type, payload, lookupThread)` | `hub.alert` | Hub `connection.alert` (a signed-out account) and `board.error` (a task tracker refused a write) | `/dashboard-ui/` |
| same | `hub.item` | Hub `thread.changed` with reason `pushed` (an item another source pushed into the feed; its title and body come from `getThread`) | `/dashboard-ui/` |
| `approval(question)` | `approval` | an agent waiting on an approval card while the window is not focused | `/` |
| `desktopNotification({ title, subtitle, body })` | `watch` | a page watch change (title `Page Monitors`, as the page-change-detector's DesktopNotifier writes it): its headline as the title, its detail as the body | `/` |
| same | `app` | any other desktop notification ([DesktopNotificationTap](../../../shell/DesktopNotificationTap.md)): tab attention, desktop integration, site APIs, a new paired device, a port in use, triggers | `/` |
| `chatReply({ conversationId, content, owner })` | `chat.reply` | a web chat turn that finished; owned by the credential that ran it | `/?conversation=<id>` |

`desktopNotification` returns null for approval and takeover questions (`LumaBrowser needs your approval`,
`LumaBrowser needs you`: the approval presenter relays them as `approval`) and for titles starting `Hub: ` (the Hub's
Dashboard events relay them as `hub.alert`), so nothing arrives twice.

Hub `thread.changed` with reason `notification` is skipped: the same notification already went out as
`notification` when it was intercepted. Only the `personal-hub` extension's events count.
