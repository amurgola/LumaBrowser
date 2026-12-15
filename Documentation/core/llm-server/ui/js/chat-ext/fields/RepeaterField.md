# RepeaterField

`core/llm-server/ui/js/chat-ext/fields/RepeaterField.js`

`type: 'repeater'`: an array of sub-field groups under `key` with
"Add <itemLabel>" (with a stroked plus icon) and per-item Remove; optional AI add through
`assistAdd({ api, items, rootModel, setStatus })` returning an item or `null`.

## Methods

- `field(spec)`: the `repeater` template with one item row per array entry (each keeps a stable key, so its row follows it when another is removed), "Add <itemLabel>", and the AI add when `assistAdd` is given.
- `fieldAddItem`, `fieldRemoveItem` (renames the items after it), `fieldAssistAdd` (`row.busy` and `row.status` while it runs).
