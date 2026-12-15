# ImageRuntimesCard

`core/llm-server/ui/js/image-setup/ImageRuntimesCard.js`

The Image Runtimes card, a view over the shared `runtimeRow` template ([SetupTemplates](../setup-ui/SetupTemplates.md), rows from [ImageRuntimeRow](ImageRuntimeRow.md)): installed runtimes above a remembered Catalogue fold (open while one of its rows installs or nothing is installed), Install, Update (only when a newer release exists) or Reinstall through [RuntimeInstallModal](../setup/RuntimeInstallModal.md) (prebuilt download or locate), Uninstall, Clear registration, Relocate, live install progress and the update pill. The head badge goes through [CardHead](../setup-ui/CardHead.md) ("n/a", or "N/M installed").

## Methods

- `paint()`; `onRuntimeEvent(evt)` (start, resolved, download, companion download, extract, error, finalize); `paintProgress(id)` redraws that one row; `refreshUpdateInfo()` (redraws the rows with the upstream answer); `locate(id)`; `settled()`.
- A click on a row head expands or collapses it (`runtimeToggle`), and the row stays as the user left it through repaints and progress ticks. Row buttons call the view's `action` handler; a running Install or Uninstall shows "Installing…" or "Removing…".
- `publishStatus()`: reports to the Image tab's [system status line](../setup-ui/system/SystemStatusStrip.md) (installing, failed, missing, an update for the runtime in use, else the chosen runtime's name) after each paint, update check and progress tick; the Image server card calls it after its own paint so the line names the chosen runtime.
- `ImageRuntimesCard.applyProgress(slot, type, payload)` folds a progress event into a slot.

## Globals

Reads `window.localStorage` through FoldMemory.

## Notes

Bug H13 (kept fixed): a progress tick redraws only its row, so a row the user expanded stays expanded; a failed install keeps its message and the retry button.
