# ModelPickerTemplates

`core/llm-server/ui/js/chat/composer/ModelPickerTemplates.js`

The model picker's ResonantJs templates, drawn by `kind` from the rows
[ModelPicker](ModelPicker.md) and [LocalModelRows](LocalModelRows.md) make.

## Templates

- `pickerRow:group`: a group heading ("Local", "Anthropic", "Providers").
- `pickerRow:head`: a family and size heading (`.cm-model-head`, the size
  badge, `is-family-start`).
- `pickerRow:local`: a local model's block: the one-line row (`localPart`
  pieces by kind: quant badge, name, "estimated"), "In use", the context button
  (`aria-expanded`), the Tune button, the `.cm-ctx-panel` of `contextChip` rows
  when unfolded, and its `profileOption` rows. Before the context button sits
  `DETECT_BUTTON` (`.cm-detect-btn`, a text button shown while `canDetect`,
  `is-working` and `aria-busy` while `detecting`; a click calls the view's
  `detect`), and under the row `.cm-detect-note` (`role="status"`) shows
  `detectNote` ([ModelSettingsDetect](ModelSettingsDetect.md)).
- `pickerRow:remote`: a provider's model (`.cm-model-opt` with the ready dot,
  its label and Tune button) and its profiles.
- `contextChip`: one context size (`cls`, the size, a note).
- `profileOption`: one profile line.

`ModelPickerTemplates.TEMPLATES` is the map the picker registers.

## Changes (2026-12-24)

`GROUP` is `{ label, route, routeTone, routeTip }`: the name (`.cm-model-group-name`) and, for a paired computer, the
route chip (`.cm-model-route`, with `warn` or `bad` for an open connection and its tooltip); hidden when `route` is ''.

## Changes (2026-12-30)

Every row that can be picked is a `role="option"` (`_option(classes, title, handler)`): `optionId`, `sel`
(`aria-selected`) and `active` (`is-active`, the highlighted row), with `res.point` on pointer moves; the rows need
those fields, which `ModelPickerOptions.marked` adds. "In use" (`IN_USE`) is on provider models and profiles too, since
the fill now means the highlighted row. `pickerEmpty` is the "No matches" line.
