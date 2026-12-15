# MusicRuntimeMarkup

`core/llm-server/ui/js/music-setup/MusicRuntimeMarkup.js`

Template and variables of the Music Runtime card ([MusicRuntimeCard](MusicRuntimeCard.md)): name, version and status rows, hardware / WSL2 / GPU-in-WSL pills, the install progress, the "Rebuild needed" notice, and Install, Update to X, Reinstall, Cancel, Check for updates, Uninstall and Stop server.

## Members

- `MARKUP` (a plain message, or the runtime: `#musicInstallBtn`, `#musicCancelInstallBtn`, `#musicCheckUpdatesBtn`, `#musicUninstallBtn`, `#musicStopBtn`, `#musicInstallLine`), `TEMPLATES` (`musicHwPill`, `musicProgress` and its kinds `download`, `failed`, `installing`).
- `state(row, progress, running)` the card's variables; `message(text)` a plain message in place of the runtime.
- `pill(state, installed)` `[tone, text]` for the head badge; `isStaleBuild(row)` (a managed install from a different source pin or an older `envRevision` than the catalog carries).

## Globals

None.
