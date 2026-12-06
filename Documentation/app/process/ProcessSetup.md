# ProcessSetup

`app/process/ProcessSetup.js`

Process configuration that precedes everything else.

## Methods

- `new ProcessSetup(ctx, { crashTracer?, debugLog?, createStallGuard?, log? })`; the first two
  default to the [CrashTracer](../../core/diagnostics/CrashTracer.md) and
  [DebugLog](../../core/DebugLog.md) statics; `createStallGuard(ctx, log)` builds the
  [MainThreadStallGuard](../../core/diagnostics/MainThreadStallGuard.md) over `ctx.electron.ipcMain`.
- `run()` false when another instance holds the lock (`app.exit(0)` was called).
  In order:
  1. `LUMA_DATA_DIR` (a relative value is resolved against the working directory, since Electron refuses a
     relative path) sets `userData` (the Chromium profile and the instance lock
     live there too); `ctx.dataDir` is it, else `userData`;
  2. the crash journal, before the lock so even that exit is recorded;
  3. the single-instance lock (per `userData`, so per profile); `second-instance`
     restores, shows and focuses the running window. The launch that loses the
     lock prints `ALREADY_RUNNING` before it exits: on Wayland the running
     window cannot be raised from another process, so without the line the
     launch looked like a crash. A second copy on another
     data dir (a portable build next to an installed one) passes this lock but
     loses the API port; [HeavyServices](../ready/HeavyServices.md) recognises
     the running LumaBrowser on that port and quits the newcomer, so one
     LumaBrowser runs at a time either way. Detached tab windows
     ([TabWindows](../window/TabWindows.md)) are windows of this one process
     and never touch the lock. Web links on the command line open as tabs through
     [LaunchUrls](LaunchUrls.md) (`ctx.launchUrls`): this launch's own argv is
     queued for the first load, a second instance's argv is opened when it
     arrives;
  4. dev only: the console ring buffer behind the chat's "Copy Logs", and the
     main-thread stall guard (`ctx.stallGuard`), started here so it wraps
     `ipcMain` before any controller registers; it logs `[main-stall]` lines;
  5. [UnhandledRejectionTap](UnhandledRejectionTap.md);
  6. `app.userAgentFallback = ChromeIdentity.USER_AGENT` (service workers read it);
  7. Chromium switches: `enable-features=UseSkiaRenderer,SpareRendererForSitePerProcess`,
     `force-color-profile=srgb`, `disable-features=CalculateNativeWinOcclusion`,
     and on Linux `enable-transparent-visuals`.

## Why the switches

- `UseSkiaRenderer`: Vulkan rasterization stays off (full-window flashing on
  video-heavy pages).
- `SpareRendererForSitePerProcess`: one sandboxed renderer is kept warm, so a
  new (sandboxed, see [TabViewFactory](../../core/browser/tab-view/TabViewFactory.md))
  tab does not wait for a process to start. Measured on a local page: 37 ms to
  load without it, 12 ms with it. Both features ride one `enable-features`
  switch, because a second `enable-features` switch would replace the first.
- `force-color-profile=srgb`: a single HDR image must not flip the whole window
  into HDR output.
- `CalculateNativeWinOcclusion` off: occlusion recalculation woke the window on
  every tab repaint and flashed the chrome in time with video frames.

## Extension load warnings

`run()` installs [ExtensionLoadWarnings](../../core/chrome-extensions/ExtensionLoadWarnings.md)
right after the rejection tap, before any session loads an extension, so
Electron's per-session `ExtensionLoadWarning` is filtered from the first one.

## macOS hand-offs

`open-url` and `open-file` (macOS gives links and files to the running app as the default browser) go through LaunchUrls like a second instance's arguments.

## Schemes

`_registerSchemes()` registers `luma:` as privileged (NewTabPage) before the app is ready.
