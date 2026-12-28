# ImageDefaultsCard

`core/llm-server/ui/js/image-setup/ImageDefaultsCard.js`

The Image Defaults card, a view of the [ImageDefaultsMarkup](ImageDefaultsMarkup.md) template: enable switch, runtime and per-job model selectors (generation, edit, video), the remembered "More settings" fold (RAM pin, 15-minute auto-unload) and Start or Stop server ("Starting…", "Stopping…" while the call runs). Each change saves through the image API, reloads the affected state (even when the IPC threw) and repaints. The head badge goes through [CardHead](../setup-ui/CardHead.md).

## Methods

- `paint()` (also refreshes the RAM-pin hint, whose text the [RamPinHint](RamPinHint.md) callback writes into the view, and the Models card's installed-models chip); `settled()`.

## Globals

Reads `window.localStorage` through FoldMemory.

## Changes (2026-12-28, RAM pin fix button)

The hint callback is `_showRamPinHint(text, action)`: it sets the caption and the fix button's words and tooltip (`ramPinFixLabel`, `ramPinFixTitle`; empty hides the button). The `fixRamPin` handler calls [RamPinHint](RamPinHint.md) `runFix()`.
