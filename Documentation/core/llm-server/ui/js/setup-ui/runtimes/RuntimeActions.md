# RuntimeActions

`core/llm-server/ui/js/setup-ui/runtimes/RuntimeActions.js`

What a runtime row's buttons do.

## Methods

- `trigger(action, id, url)`: `open-external` / `open-releases` (preload `openExternal`, else `window.open`), `register-binary`, `clear-binary`, `install` (the [RuntimeInstallModal](../../setup/RuntimeInstallModal.md) chooser, given the row's `hardware` so it warns when the host is not ready; skipped for extension runtimes; "auto" clears a manual registration first), `install-prerelease` ([PrereleaseInstall](PrereleaseInstall.md)), `relocate`, `uninstall`. Changes repaint the runtimes and Defaults cards. Busy buttons and the install progress go through `rows` (the card's [RuntimeRows](RuntimeRows.md)): `setBusy`, `setProgress`.
- `autoInstall(id, channel?)`, `locate(id)`, `clearManualShadow(runtime, id)`.

## Globals

Reads `window.open`; dialogs through [Dialogs](../../dialogs/Dialogs.md).

## Changes (2026-12-13, ResonantJs)

The modal buttons and row buttons are ResonantJs `action` entries; the progress strip and disabled buttons moved from `RuntimeRowProgress` to [RuntimeRows](RuntimeRows.md).
