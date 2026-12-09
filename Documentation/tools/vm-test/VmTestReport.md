# VmTestReport

`tools/vm-test/VmTestReport.js`

Reads a VM test's results folder into console lines and a verdict. Part of [VmTestRun](VmTestRun.md).

```
guest: Microsoft Windows 11 Enterprise N LTSC 10.0.26100 | node v26.13.1 | GPU: NVIDIA GeForce RTX 3090 ...
install: ok after 98 s
smoke: ok after 46 s, app boot clean (exit 0, 44.9 s)
unit: FAILED (exit 1) after 9 s
  suites 10/12 passed, tests 139/141 passed, 2 failed
    tests/a.test.js > Suite > the failing test
    tests/b.test.js: suite failed to run
```

The run passes only when every required step (`node`, `source`, `install`, `smoke`, plus `unit` / `e2e` when
asked) has a `0` line in `steps.txt`; a step with no line "did not run". Guest test paths are cut to the repo path
after `src/`. The failure list stops at 25 lines with a count of the rest.

## Methods

- `read(resultsDir, { requiredSteps })`: `{ passed, lines }`.
- Constant: `MAX_FAILURE_LINES`.
