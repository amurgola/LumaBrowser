# RamPinHint

`core/llm-server/ui/js/image-setup/RamPinHint.js`

The caption on the image "RAM pin" row: pin progress, the pinned size, or the failure. Re-polls every 1.5 s while pinning or just after enabling.

## Methods

- `new RamPinHint(store, getApi, onText)`; `refresh(shown)` hands the caption to `onText` (the Defaults card writes it into its view) and keeps polling while it should; `RamPinHint.describe(status)` returns `{ text, poll }`.

## Globals

None.
