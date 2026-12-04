# BasaltPythonFinder

`extensions/basalt-runtime/BasaltPythonFinder.js`

Finds a Python that can build a Basalt build's server venv.

## Methods

- `new BasaltPythonFinder({ range, platform?, exec? }).find()` resolves
  `{ command, args, version }` for the first candidate that prints a Python 3
  version inside `range` (`{ minMinor, maxMinor }`, the build's `python` in
  [BasaltCatalog](BasaltCatalog.md)) with `venv` and `ensurepip` importable, or
  throws a `RuntimeInstallError` with code `PYTHON_NOT_FOUND` and a platform
  message that names the range and says what to install. `exec` defaults to
  core `PythonEnvShell.exec`.
- Candidates (`CANDIDATES`): Windows `py -3.12`, `py -3.11`, `py -3.10`,
  `py -3.13`, `py -3.14`, then `python`, `python3`; Linux `python3.12`,
  `python3.11`, `python3.10`, `python3.13`, `python3.14`, then `python3`. Each
  runs with `-I -c PROBE_CODE`; one outside the range is passed over.
- `parseVersion(stdout)`, `inRange(version, range)`.

## Why

The range belongs to the build because the two builds' servers differ:
upstream's 0.5.5 asks for Python 3.10+, the LumaByte build (upstream's main
after 0.6.2) for 3.12+. A PC with 3.11 and 3.14 must give 3.11 to the first and
3.14 to the second. 3.12 is tried first: both take it, and it is the version
the 0.5.x requirements were installed with on Windows (2026-11-21). The upper
ends are what was tried: 3.13 for upstream's build, 3.14 for the LumaByte build
(Linux x64, 2026-12-04). The probe imports `ensurepip`
because Debian splits it into `python3-venv`, without which `-m venv` fails
later. The probe code uses single quotes only so no escaped double quotes cross
the Windows command line.
