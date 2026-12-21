# NotificationDaemonProbe

`core/browser/notifications/NotificationDaemonProbe.js`

Knows, without ever blocking, whether the Linux desktop notification service
(`org.freedesktop.Notifications`) answers. Read by
[NativeNotificationGate](NativeNotificationGate.md). CommonJS.

## Rules

- Linux only. On Windows and macOS it never asks anything and always answers
  yes.
- Until a check says otherwise, the service counts as available (the
  behaviour before the probe existed).
- Every check asks the bus `NameHasOwner`. Owned means available.
- Not owned means unavailable at once. Then, at most every `START_RETRY_MS`
  (5 minutes), it asks the bus `StartServiceByName` in the background
  (`START_TIMEOUT_MS`, 30 s), because a daemon started on demand (dunst on
  many desktops) owns the name only after a first start. If ownership follows,
  the service is available. A broken service logs a failed start in the user
  journal each time, which is why starts are rate limited.
- A bus it cannot ask (no client installed, no session bus) keeps the current
  answer.
- Each change is logged once: `[notifications] nothing answers as the desktop
  notification service ...` and `... answers again ...`.

## Methods

- `new NotificationDaemonProbe({ platform, bus, now, log, timers })`. `bus` is
  a [SessionBusCall](SessionBusCall.md); the rest are test seams.
- `start()`: checks now and every `CHECK_MS` (30 s) on an unref'd timer. Once.
- `stop()`.
- `refresh()`: one check at a time; a caller during a check shares it.
  Resolves the availability it settled on.
- `isAvailable()`: the last answer.
