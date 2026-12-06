# OverlayInput

`core/browser/ui/overlay/OverlayInput.js`

## Methods

- `new OverlayInput(root, api, win)`, `attach()`:
  - mousedown on `[data-bd-action]` (prevented, so it lands before the URL
    bar's blur) -> `sendAction({ action, index, id, url, value })`. `value` is
    the text of the field the element names with `data-bd-value-from` (a
    selector inside the layer), else `null`;
  - Enter in an `input[data-bd-submit]` -> `sendAction` with that attribute as
    the action and the field's text as `value`;
  - mousemove over `[data-bd-index]` -> `sendHover({ index })`;
  - Ctrl/Cmd+C with a selection -> `execCommand('copy')`.
