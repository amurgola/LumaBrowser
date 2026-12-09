# WindowsGuest

`tools/vm-test/WindowsGuest.js`

Drives the Windows VM through the QEMU guest agent: each call is `guest-exec` of
`powershell.exe -EncodedCommand <UTF-16LE base64>` as SYSTEM, then `guest-exec-status` polls until it exits.
Part of [VmTestRun](VmTestRun.md).

- Ready: the agent answers and `quser` shows the console session `Active` (the task needs a signed-in user).
- Start: installs the VC++ 2015-2022 x64 runtime when `vcruntime140.dll` is missing (`aka.ms/vs/17/release`,
  `/install /quiet /norestart`), fetches the runner to `C:\LumaVmTest\runner.ps1`, and registers and starts the
  scheduled task `LumaVmTest` with an `Interactive` principal for `valdev`, so the runner and the app it launches
  run in the user's desktop session (session 1), not SYSTEM's session 0.
- Shutdown: `virsh shutdown --mode agent,acpi`.

## Methods

- `new WindowsGuest({ profile, virsh, sleep })`.
- `waitUntilReady(timeoutMs)`, `startRunner(serverUrl)`, `shutdown()`.
- Constants: `TASK_NAME`, `POLL_MS`.
