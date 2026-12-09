# VmTestRun

`tools/vm-test/VmTestRun.js`

Runs LumaBrowser's tests on one of the two test VMs on the Linux dev PC (`npm run test:vm -- <windows|macos>`).
Thin entry: `scripts/vm-test.js`. Flags are in [VmTestOptions](VmTestOptions.md).

```
npm run test:vm -- windows                                   # whole unit suite on Windows 11
npm run test:vm -- macos --unit tests/core/browser           # a slice of the unit suite on macOS
npm run test:vm -- windows --e2e browser-widgets,web-platform # e2e suites (no unit run)
npm run test:vm -- macos --unit --e2e terminal --keep         # both, and leave the VM up to look at it
```

## What a run does

1. Claims the VMs ([VmLease](VmLease.md)): holds both desktop launchers' locks and refuses (exit 2) while either
   VM is running, because only one VM can hold the passed-through RTX 3090.
2. Packs the working tree, uncommitted changes included ([SourceBundle](SourceBundle.md)), and serves it with the
   guest runner on the libvirt network ([BundleServer](BundleServer.md), `192.168.122.1`, a free port).
3. Boots the VM headless (`virsh start`, no Moonlight stream) and waits up to 5 min for the signed-in desktop.
4. Starts the guest runner ([GuestRunners](guest/GuestRunners.md)) in the signed-in user's session:
   [WindowsGuest](WindowsGuest.md) through the QEMU guest agent and an interactive scheduled task,
   [MacGuest](MacGuest.md) over SSH. The runner's progress lines are printed as `[windows] ...` / `[macos] ...`.
5. The runner installs Node (the host's version), refreshes the source, runs `npm ci` only when the lockfile or Node
   changed ([GuestPlan](GuestPlan.md)), boots the app once (`crash:repro --runs 1` on a fresh profile, the smoke
   step), runs the unit and e2e tests with jest's JSON output, and uploads its results folder.
6. Unpacks the results into the output folder, prints [VmTestReport](VmTestReport.md)'s summary and shuts the VM
   down (Windows: guest agent, then ACPI; macOS: `sudo shutdown`, then ACPI), unless `--keep`.

The VM is shut down and the lease released on every path after the boot: a failure, the timeout, or Ctrl+C.

Exit code: 0 every step passed, 1 a step failed (the results are still there), 2 refused or the run broke down.

## Results folder

`test-data/vm-test/<vm>-<time>/` (or `--out`): `steps.txt` (`name exit seconds` per step), one `<step>.log` per
step, `guest.txt` (OS, Node, GPUs), `smoke/summary.json` (crash-repro), `unit.json` and `e2e.json` (jest `--json`).

## E2E in the VMs

The e2e harness seeds from a `settings.db`; in a VM that is the profile the smoke boot just created
(`LUMA_E2E_SEED_DB`), so suites run on a blank slate with no local models. Suites that need a model (most chat and
image suites) fail there; the ones that boot with `requireModels: false` (browser-widgets, agent-browsing,
terminal, site-apis and similar) are the useful ones. Test windows open on the VM's own display, never the host's.

## The VMs (set up outside the repo)

- Windows 11 LTSC (`win11`, 192.168.122.80, 16 vCPU, 32 GB): QEMU guest agent; the user `valdev` is signed in at
  boot. The first run installs the VC++ 2015-2022 x64 runtime as SYSTEM: Jest's resolver (`unrs-resolver`) and
  Electron's download helper are Rust MSVC builds that need `vcruntime140.dll`, which a fresh LTSC lacks.
  Work folder `C:\LumaVmTest`.
- macOS 26 on x86_64 (`macos`, 192.168.122.63, 8 vCPU, 32 GB): SSH alias `macos-vm` with this PC's key,
  auto-login for `valdev`, passwordless `sudo /sbin/shutdown`. No Xcode tools, so nothing may compile. Work folder
  `~/luma-vm-test`.
- The desktop launchers and the VM definitions live in `~/Desktop/Claude/win11-vm` and `~/Desktop/Claude/macos-vm`.

Neither guest needs a compiler: the install skips the root `postinstall` (`electron-rebuild` of better-sqlite3,
whose N-API prebuilds load in Node and Electron alike) and rebuilds only the dependencies that declare their own
install script.

## Methods

- `new VmTestRun({ root, env, log, error, virsh, makeLease, makeGuest, makeServer, bundle, unpack, signals, sleep })`.
- `execute(argv)`: resolves the exit code.
- Constants: `READY_TIMEOUT_MS` (5 min), `SHUTDOWN_TIMEOUT_MS` (3 min), `POLL_MS`.
