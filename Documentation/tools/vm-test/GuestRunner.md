# GuestRunner

`tools/vm-test/GuestRunner.js`

Builds the script a guest runs: the static runner for its OS ([GuestRunners](guest/GuestRunners.md)) behind a
header that sets the [GuestPlan](GuestPlan.md) values as variables. PowerShell: `$ServerUrl`, `$NodeVersion`,
`$LockHash`, `$WorkDir`, `$RebuildPackages`, `$RunUnit`, `$UnitPatterns`, `$E2eSuites`, single-quoted with `''` for
an apostrophe, lists as `@(...)`. POSIX: the same as `SERVER_URL`, `NODE_VERSION`, `LOCK_HASH`, `WORK_DIR`,
`REBUILD_PACKAGES`, `RUN_UNIT`, `UNIT_PATTERNS`, `E2E_SUITES`, single-quoted with `'\''`, lists as bash arrays, and a
`~/` work folder written as `"$HOME"/...`. Part of [VmTestRun](VmTestRun.md).

## Methods

- `script(guestKind, plan, workDir)`: `guestKind` is `windows` or `macos`.
- Constant: `BODY_FILES`.
