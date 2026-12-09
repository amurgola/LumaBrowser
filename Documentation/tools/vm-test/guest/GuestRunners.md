# Guest runners

`tools/vm-test/guest/runner.ps1` (Windows PowerShell 5.1) and `tools/vm-test/guest/runner.sh` (macOS bash 3.2)

The scripts the VMs run for a VM test, served by [BundleServer](../BundleServer.md) behind the plan header from
[GuestRunner](../GuestRunner.md). Both do the same steps in the work folder, each recorded as
`name exit seconds` in `results/steps.txt` with its output in `results/<name>.log`, and post `name: started` /
`name: exit N after Ss` to the host:

1. `node`: installs Node `NodeVersion` from nodejs.org into `node/` unless that version is already there.
2. `source`: deletes everything in `src/` except `node_modules`, then unpacks `GET /tree.tgz` into it.
3. `install`: skipped (logged as cached) while `lock-hash` matches; else `npm ci --ignore-scripts`, `npm rebuild`
   of the plan's packages, `node node_modules/electron/install.js`, then writes `lock-hash`.
4. `smoke`: `npm run crash:repro -- --runs 1 --out results/smoke` with `LUMA_DATA_DIR=seed` (a fresh profile) and
   `LUMA_BACKGROUND_WINDOWS=1`.
5. `unit` (when asked): `npm test -- <patterns> --json --outputFile=results/unit.json`.
6. `e2e` (when asked): `npm run test:e2e -- <suites> --json --outputFile=results/e2e.json` with
   `LUMA_E2E_SEED_DB=seed/settings.db`; recorded as `skipped` when the smoke boot left no `settings.db`.

A failed `node`, `source` or `install` stops the run. Whatever happened, the results folder is packed and sent with
`PUT /results` (a `trap ... EXIT` in bash, `try/finally` in PowerShell). `guest.txt` records the OS, Node and GPUs.

PowerShell 5.1 notes, each one learned in the first runs: the file stays ASCII (no BOM means ANSI);
progress goes through `Write-Host`, because pipeline output becomes part of a function's return value; each step
runs as `cmd.exe /d /s /c "<command> > log 2>&1"` and waits on that one process (`Start-Process -Wait` would also
wait for a leftover crashpad handler), with the process handle read first so `ExitCode` is filled.
