# BasaltPythonPackages

`extensions/basalt-runtime/BasaltPythonPackages.js`

What pip installs into the server venv of one unpacked Basalt archive.

## Methods

- `new BasaltPythonPackages({ layout, readText?, exists? }).pipArguments()`:
  the words after `pip install`. An archive with a `requirements.txt` gives
  `['-r', <that file>]`. An archive without one gives the requirement strings
  of its `pyproject.toml`'s `[project]` `dependencies`, such as
  `numpy==2.5.3`. An archive with neither file, or a `pyproject.toml` that
  lists no dependencies, is a `RuntimeInstallError` with code
  `NO_PYTHON_PACKAGES`. `readText` and `exists` are test seams.
- `BasaltPythonPackages.dependenciesOf(pyprojectText)`: those requirement
  strings in order, read from the `dependencies = [ ... ]` list of the
  `[project]` table only (a line's comment is dropped; the test group under
  `[dependency-groups]` is not installed).

## Why

Basalt's release archives through 0.7 ship a `requirements.txt`. From 0.8
they are made for `uv sync` and carry `pyproject.toml` and `uv.lock`
instead, with every package pinned by `==` in `pyproject.toml`. Installing
that list through the venv's pip gives the same versions without requiring
uv on the user's machine. The versions are the pins; the lock file's hashes
are not checked by this route.
