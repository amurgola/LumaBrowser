# OverlayInput

`core/browser/ui/overlay/OverlayInput.js`

## Methods

- `new OverlayInput(root, api, win)`, `attach()`:
  - mousedown on `[data-bd-action]` (prevented, so it lands before the URL
    bar's blur) -> `sendAction({ action, index, id, url })`;
  - mousemove over `[data-bd-index]` -> `sendHover({ index })`;
  - Ctrl/Cmd+C with a selection -> `execCommand('copy')`.
