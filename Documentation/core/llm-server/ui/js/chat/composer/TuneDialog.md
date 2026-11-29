# TuneDialog

`core/llm-server/ui/js/chat/composer/TuneDialog.js`

The shared body of the Tune dialogs: a chat model's [ModelTunePanel](ModelTunePanel.md) and an image model's
[ImageTunePanel](../../image-setup/ImageTunePanel.md). Rows either inherit, shown as "Inherit (value)" in a select's
first choice or an input's placeholder, or are overridden and carry an accent dot; the modal shell takes Enter to
save (a select keeps Enter) and Escape or the backdrop to cancel; a row can open outlined; the form reads back as a
sparse set of overrides (blank fields left out, which is what "inherit" means to the stores).

## For subclasses

- `_show(root, cardHtml)` puts the card up (`cm-modal cm-tune`) and arms the keys; returns the card.
- `_rowHtml(field, value)` one labelled control for `field: { id, label, kind: 'select' | 'number' | 'text', options?,
  min?, max?, step?, suffix?, hint? }`; the hint is the row's tooltip.
- `_outline(fieldId)` outlines (`OUTLINE_CLASS`, `cm-setting-hl`), scrolls to and focuses a row until it is edited.
- `_formOverrides(fields)`, `_showError(message)`, `_nested(open)` (a nested prompt keeps its own keys), `_close()`.
- Hooks: `_inheritText(field)`, `_save()`, `_onAct(action)` for any `data-act` other than cancel and save.
