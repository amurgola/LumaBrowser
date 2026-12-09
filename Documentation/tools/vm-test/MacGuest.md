# MacGuest

`tools/vm-test/MacGuest.js`

Drives the macOS VM over SSH (`ssh -o BatchMode=yes macos-vm ...`). Part of [VmTestRun](VmTestRun.md).

- Ready: SSH answers and `stat -f %Su /dev/console` is the user (auto-login done, so the app can open windows).
- Start: fetches the runner to `~/luma-vm-test/runner.sh` and starts it with `nohup` in the background, so it
  outlives the SSH call; a process started from SSH as the console user can open windows.
- Shutdown: `sudo -n /sbin/shutdown -h now` (a sudoers rule allows it without a password); ACPI as the fallback,
  since macOS answers the ACPI power button with a dialog.

## Methods

- `new MacGuest({ profile, virsh, ssh, sleep })`.
- `waitUntilReady(timeoutMs)`, `startRunner(serverUrl)`, `shutdown()`.
