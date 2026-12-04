# MainThreadStallGuard

`core/diagnostics/MainThreadStallGuard.js`

Dev-only guard that logs main-thread stalls, so a regression that blocks every
window shows up in the console. [ProcessSetup](../../app/process/ProcessSetup.md)
starts it when `ctx.isDev`; packaged builds never construct it and pay nothing.

## Methods

- `new MainThreadStallGuard({ ipcMain, log?, thresholdMs = 50, monitor?, timers? })`;
  `monitor` is `perf_hooks.monitorEventLoopDelay`, `timers` `{ setInterval, clearInterval }` (seams).
- `start()` installs an [IpcHandlerTimer](IpcHandlerTimer.md) on `ipcMain`,
  enables the event-loop delay histogram (10 ms resolution) and checks it every
  second (an unref'd interval). Returns `this`. Must run before any IPC
  controller registers.
- `stop()` clears the interval and disables the histogram.

## Log lines

- `[main-stall] ipc <channel> held the main thread <ms> ms (synchronous part)`
- `[main-stall] event loop blocked up to <ms> ms in the last 1 s; ipc around it: <channels | none>`

"none" with no busy JavaScript in a CPU profile means the Electron UI thread
itself was busy (native work), not a handler.

## Measuring with it

`tmp/b-mainthread/e2e-measure.js` (scratch, git-ignored) booted an isolated
instance on a seeded copy and drove real IPC; the guard's lines named the slow
handlers ranked in the 2026-11-29 main-thread pass.
