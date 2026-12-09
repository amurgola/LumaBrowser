# VmTestOptions

`tools/vm-test/VmTestOptions.js`

Parses the `npm run test:vm` command line into
`{ vm, unit, e2eSuites, keep, timeoutMinutes, outDir, dryRun, help }`. Part of [VmTestRun](VmTestRun.md).

- `<vm>`: the first word, `windows` (`win`, `win11`) or `macos` (`mac`); see [VmProfiles](VmProfiles.md).
- `--unit [pattern ...]`: `unit` is `{ patterns }`, the words after the flag up to the next flag (none = whole
  suite). Without `--unit` and without `--e2e`, the whole unit suite runs; with only `--e2e`, `unit` is `null`.
- `--e2e suite[,suite ...]`: e2e suite names, split on commas and spaces.
- `--keep`, `--timeout MIN` (default 120), `--out DIR` (default `test-data/vm-test/<profile id>-<ISO time>`),
  `--dry-run`, `--help` / `-h` (also when there are no arguments).

## Methods

- `parse(argv, { root, now })`.
- Constants: `USAGE`, `DEFAULT_TIMEOUT_MINUTES`.
