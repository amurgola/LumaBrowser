# IpcHandlerTimer

`core/diagnostics/IpcHandlerTimer.js`

Wraps `ipcMain`'s registration methods so every handler and listener is timed.
Used by [MainThreadStallGuard](MainThreadStallGuard.md) in dev builds only.

## Methods

- `new IpcHandlerTimer({ thresholdMs, onSlow(channel, ms), now? })`.
- `install(ipcMain)` patches `handle`, `handleOnce`, `on`, `once`, `addListener`,
  `prependListener`, `prependOnceListener` to register a timed wrapper, and
  `removeListener` / `off` so a caller still removes a listener by the function
  it registered.
- `wrap(channel, listener)` the timed wrapper: same `this`, arguments, return
  value and throw as the listener. When the synchronous part (the call up to
  its first `await`) runs `thresholdMs` or longer, `onSlow` is called; a
  throwing reporter is swallowed.
- `takeWindowChannels()` the channels that ran since the last call plus those
  whose promise is still pending, then a fresh window starts. The guard uses it
  to name the IPC around an event-loop stall.

## Why

Work that runs after a handler's first `await` does not show in the
synchronous time, so a stall in a continuation is reported by the event-loop
monitor, with the channels in flight around it.
