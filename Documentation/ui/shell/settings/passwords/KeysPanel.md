# KeysPanel

`ui/shell/settings/passwords/KeysPanel.js`

Settings > Passwords & autofill > API keys and tokens: secrets the assistant can use by placeholder without reading
them. A key named "openai" is written `{{vault:openai}}`. Rows show the name, the placeholder and a masked value,
with Show / Copy / Edit / Delete (Delete asks for a second click). Show, Copy and Save first unlock the vault
(`security.request()`). Editing leaves the value empty, and an empty value keeps the saved one. "Let the assistant use
this key" sets `aiAccess`.

## Drawing

A [ResonantView](../../../../core/llm-server/ui/js/resonant/ResonantView.md) made without markup over `#gsKeySection` in `index.html`. The editor's boxes are bound two-way to the view's `editor` object (`EMPTY_EDITOR`: `open`, `id`, `name`, `value`, `notes`, `aiAccess`, `error`); the value box's placeholder follows `editor.id`. The list is the `keys` list (`res-container`) of [PasswordsTemplates](PasswordsTemplates.md) `vaultRow`s (the placeholder as code); the empty line shows while it is empty. Delete arms through [DeleteArming](DeleteArming.md).

## Methods

- `new KeysPanel({ feedback, security })`, `install()`, `refresh()`, `render()`, `openEditor(id)`, `closeEditor()`.
- `KeysPanel.MASK`, `KeysPanel.EMPTY_EDITOR`.
