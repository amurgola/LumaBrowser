# GuestPlan

`tools/vm-test/GuestPlan.js`

What the guest runner is told for one VM test:
`{ serverUrl, nodeVersion, lockHash, rebuildPackages, unitPatterns, e2eSuites }`. Part of [VmTestRun](VmTestRun.md).

- `nodeVersion`: the host's Node, so the guests test on the same one.
- `lockHash`: 16 hex characters of SHA-256 over the Node version and `package-lock.json`; the guest keeps its
  `node_modules` while the hash matches.
- `rebuildPackages`: the guest installs with `npm ci --ignore-scripts` (the root `postinstall` would compile
  better-sqlite3, and the guests have no compiler), then `npm rebuild`s the top-level packages the lockfile flags
  with `hasInstallScript` whose installed `package.json` declares a `preinstall`, `install` or `postinstall`
  script. A package flagged only for its `binding.gyp` (better-sqlite3) is left alone. Today: `@parcel/watcher`,
  `koffi`, `tree-sitter-powershell`, `unrs-resolver`.
- `unitPatterns`: `null` for no unit run, `[]` for the whole suite.

## Methods

- `build({ root, options, serverUrl, nodeVersion = process.version })`.
