# TuneDialog

`core/llm-server/ui/js/chat/composer/TuneDialog.js`

The shared body of the Tune dialogs: a chat model's [ModelTunePanel](ModelTunePanel.md) and an image model's
[ImageTunePanel](../../image-setup/ImageTunePanel.md). Rows either inherit, shown as "Inherit (value)" in a select's
first choice or an input's placeholder, or are overridden and carry an accent dot; the modal shell takes Enter to
save (a select keeps Enter) and Escape or the backdrop to cancel; a row can open outlined; the form reads back as a
sparse set of overrides (blank fields left out, which is what "inherit" means to the stores; numbers sent as
numbers).

## The card view (ModelTunePanel)

A subclass describes the card and `_showCard(root, card)` draws it as a
[ResonantView](../../resonant/ResonantView.md) (`TuneDialog.CARD`) in a host
appended to `root`, with the rows a [FieldForm](../../forms/FieldForm.md) of
family `tune` (FieldTemplates `tune:section` and the tune rows) mounted in
`.cm-tune-form`; it resolves once the card shows. `card` is `{ title, model?,
isProfile?, profileName?, intro: { lead, bold?, tail? }, sections: [{ label?,
help?, note?, fields: [{ field, value }] }], left?: { act, label, title? } }`;
each `field` is `{ id, label, kind: 'select' | 'number' | 'text', options?,
min?, max?, step?, suffix?, hint?, placeholder? }` (the hint is the row's
tooltip, a placeholder replaces the inherit text) and `value` its own override
(undefined or null inherits). The profile name box (`data-tune-name`) shows
only while `isProfile`, bound to the card's `profileName`; the left button
keeps its `data-act` and goes to `_onAct(act)`.

## For subclasses

- `_showCard(root, card)` (above); `_fieldValue(id)` the typed value of one
  row (untrimmed).
- `_outline(fieldId)` outlines (`OUTLINE_CLASS`, `cm-setting-hl`), scrolls to
  and focuses a row until it is edited; an unknown id is ignored.
- `_formOverrides(fields)`, `_showError(message)` (the `.cm-tune-error`
  line), `_nested(open)` (a nested prompt keeps its own keys), `_close()`.
- Hooks: `_inheritText(field)`, `_save()`, `_onAct(action)`.
- Every subclass (ModelTunePanel, ImageTunePanel) draws through `_showCard`; the
  older HTML string path (`_show`, `_rowHtml`) is gone.
