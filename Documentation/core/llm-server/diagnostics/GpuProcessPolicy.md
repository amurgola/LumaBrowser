# GpuProcessPolicy

`core/llm-server/diagnostics/GpuProcessPolicy.js`

Decides whether the user may end a process that holds GPU memory, and gives the
reason when not.

## Methods

- `new GpuProcessPolicy({ selfPids, isOwnChild(pid), ownerIsCurrentUser(pid) })`.
- `judge({ pid, name })` returns `{ canEnd, reason }`; refusals in this order,
  with the text from `REASONS`:
  - `SELF` "LumaBrowser itself": a pid in `selfPids` (the app's own Electron
    processes, from `app.getAppMetrics()`);
  - `OWN_SERVER` "Started by LumaBrowser: stop it from its own card": a process
    the app started (a model, image or helper server);
  - `DESKTOP` "Part of the desktop session": the executable name is in
    `DESKTOP_NAMES` (compositors, display servers, shells, login managers on
    Linux; dwm, csrss, explorer and the shell hosts on Windows);
  - `OTHER_USER` "Belongs to another user": `ownerIsCurrentUser` is `false`.
  Unknown ownership (`null`) is no objection.
- `GpuProcessPolicy.programPath(name)`: the program part of a process name,
  cut before the first ` -` (nvidia-smi reports Chromium helpers such as
  JetBrains' `cef_server` by their whole command line, whose last path part was
  a log file); `programName(name)` its last path part, case kept;
  `executableName(name)` that lower-cased.

## Why

The panel offers End process from a single click plus confirmation, so the
things whose loss hurts more than a failed model load are kept out of reach:
the app itself, its own servers (which have their own Stop), and the desktop
(ending kwin or Xwayland blanks or logs out the session). The operating system
still refuses anything the user may not end; this is the friendly first word,
not the security boundary.
