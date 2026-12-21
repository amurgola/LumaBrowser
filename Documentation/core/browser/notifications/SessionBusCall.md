# SessionBusCall

`core/browser/notifications/SessionBusCall.js`

Calls a method of the session bus daemon itself (`org.freedesktop.DBus`)
through whichever command line client the host has: `gdbus`, then `busctl
--user`, then `dbus-send`. The call always runs as a child process, so a bus
that does not answer never blocks the caller. Used by
[NotificationDaemonProbe](NotificationDaemonProbe.md). CommonJS.

## Methods

- `new SessionBusCall({ run })`: `run(file, args, timeoutMs)` is a test seam
  (default `execFile`).
- `call(method, name, number?, { timeoutMs })`: resolves the reply text (for
  example `(true,)`, `b true` or `boolean true`). A missing client (`ENOENT`)
  falls through to the next. The client that worked is used alone from then
  on. Any other failure (an error reply, a timeout) rejects. With no client
  installed it rejects with `no D-Bus command line client ...`.
- `CLIENTS`: the argv of each client for a string argument and an optional
  uint32.
