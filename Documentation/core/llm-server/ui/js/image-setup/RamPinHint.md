# RamPinHint

`core/llm-server/ui/js/image-setup/RamPinHint.js`

The caption on the image "RAM pin" row: pin progress, the pinned size, or the failure. Re-polls every 1.5 s while pinning or just after enabling.

## Methods

- `new RamPinHint(store, getApi, onText)`; `refresh(shown)` hands the caption to `onText(text, action)` (the Defaults card writes it into its view) and keeps polling while it should; `RamPinHint.describe(status)` returns `{ text, poll }`, and for a failed pin also `action` (the fix button of [RamPinBlocker](../setup-ui/defaults/RamPinBlocker.md), or null).
- `runFix()` (2026-12-28): shows "Waiting for the administrator prompt...", runs the fix through the image API (`resolveRamPinBlocker`), then reads the pin again; a fix that did not go through leaves its reason and the button.

## Globals

None.
