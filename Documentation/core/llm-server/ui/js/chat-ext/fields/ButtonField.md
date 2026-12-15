# ButtonField

`core/llm-server/ui/js/chat-ext/fields/ButtonField.js`

`type: 'button'`: a generic action. `field.onClick({ api, model, rootModel, setStatus })`
runs with the button disabled; a throw shows its message in `.cm-xbtn-status`.
The hint (if any) goes above the button; no label row.

## Methods

- `field({ field })`: the `button` template with the label as the button's words (Run without one) and the hint above it.
- `fieldRun(row, spec)`: runs `onClick` with `row.busy` set; a throw shows its message in `row.status`.
