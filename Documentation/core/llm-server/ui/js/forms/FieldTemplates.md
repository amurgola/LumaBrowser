# FieldTemplates

`core/llm-server/ui/js/forms/FieldTemplates.js`

The one set of ResonantJs templates for a typed form field. A list mounted with
`res-use="field" res-use-by="type"` draws each field from the template its
`type` names, so every form in the app gets the same label, control, tooltip
and help line from one place. The chat-mode setup kinds nest through lists
drawn from these same templates, and the Tune dialogs use a second family,
`tune`.

## Templates (family `field`)

| Name | Field type | Draws |
|---|---|---|
| `field` | `text`, and any type without a template of its own | `<input type="text" class="luma-field-input">` |
| `field:number` | `number` | `<input type="number">` with `min`, `max`, `step` |
| `field:bool` | `bool` | a checkbox inside its label |
| `field:toggle` | `toggle` | a `.luma-check` checkbox with the label beside it (UiParts.check), no label row |
| `field:select` | `select` | `<select class="luma-field-select">` filled from `options` (`res-options`, groups become optgroups) |
| `field:interval` | `interval` | `.luma-interval`: a preset select from `options` whose `'custom'` entry adds `is-custom` and reveals a minutes box bound to the row's `minutes` (default 10) |
| `intervalControl` | (no field row) | the `.luma-interval` control alone (`INTERVAL_CONTROL`, which `field:interval` draws under its label); a row with `controlId` gives the box that id and the minutes box `<controlId>-custom`. The ui-kit IntervalPicker draws it |
| `field:textarea` | `textarea` | `<textarea class="luma-field-textarea">` with the row's `rows` (3 by default) |
| `field:secret` | `secret` | `<input type="password" autocomplete="off">` |
| `field:folder` | `folder` | a `.cm-xbrowse` row: the text input and a "Browse…" button (`fieldBrowse`) |
| `field:assist`, `field:assist-area` | `assist`, `assist-area` | a text line or box in `.cm-xassist-wrap` with the AI-fill rail (`fieldAssist`; stop while `streaming`, pulse while `busy`) and the `.cm-xassist-status` line; the box is read-only while streaming |
| `field:button` | `button` | the help line above, a button (`fieldRun`, disabled while `busy`), the `.cm-xbtn-status` line |
| `field:group` | `group` | `.cm-xgroup`: a title and the nested `fields` |
| `field:section` | `section` | `.cm-xsection` (`is-collapsed` while `collapsed`): a title button (`fieldFold`, caret, `aria-expanded`), help, the nested `fields` in `.cm-xsection-body` |
| `field:repeater` | `repeater` | `.cm-xrep`: label, help, the `items` (`repeaterItem`: Remove `fieldRemoveItem`, title, nested `fields`), "Add" (`fieldAddItem`), the AI add (`fieldAssistAdd`, while `canAssistAdd`) and its status |
| `field:image` | `image` | preview (`src`), Upload (`fieldPickFile` opens the hidden file box, `fieldUpload` reads it), Generate (`fieldGenerate`, while `canGenerate`), the error line |
| `field:charart` | `charart` | the character-art studio: base image, face (`fieldArtFace`), upload (`fieldArtUpload`), variations (`fieldArtVariations`), the `sections` (`charartSection`: lock text, `charartCell` grid with remove `fieldArtRemove` and regenerate `fieldArtRegen`, add `fieldArtAdd`), the error line |

Every field-family template is one element carrying `data-field="<key>"`, the
row's `classes` and `res-display="!hidden"`.

## Templates (family `tune`)

| Name | Draws |
|---|---|
| `tune` | a `.cm-tune-row`: label (the dot), `<input type="text" class="cm-modal-input">`, suffix |
| `tune:number` | the same with `<input type="number">` and `min`, `max`, `step` |
| `tune:select` | the same with a `<select class="cm-modal-input">` |
| `tune:section` | an optional `.cm-tune-section` heading (label, help beside it), the nested rows in `.cm-tune-rows`, an optional `.cm-tune-source` note |

A tune row carries `set` while its value is not blank and `cm-setting-hl`
while `outlined`; its control carries `data-field="<key>"`, reports
`fieldEdited` on input and `fieldCommit` on change.

## The field contract

What a row must hold (every property present, which
[FieldForm](FieldForm.md) guarantees): `key`, `type`, `label`, `hint` (the
label's tooltip), `help` (the line below, hidden when empty), `placeholder`,
`value`, `options`, `min`, `max`, `step` (null when unset), `inputId` (the
control's id, which the label points at), `ref`, `classes`, `hidden`, plus
`ROW_PROPS[type]` and `FAMILY_PROPS[family]`. `label`, `help` and option labels
are written as text, never as markup.

- `ROW_PROPS` gives each kind's own properties and their defaults (textarea:
  `rows`; assist
  kinds: `busy`, `streaming`, `status`, `assistTitle`; button: `busy`,
  `status`; group: `fields`; section: `fields`, `collapsed`, `note`; repeater:
  `items`, `addLabel`, `assistAddLabel`, `assistTitle`, `canAssistAdd`,
  `busy`, `status`; image: `src`, `canGenerate`, `generateLabel`,
  `generateTitle`, `busy`, `error`; charart: `baseSrc`, `faceLabel`,
  `faceBusy`, `variationsLabel`, `variationsBusy`, `sections`, `error`).
- `FAMILY_PROPS.tune` adds `suffix` and `outlined`.
- `ASSIST_RAIL`, `ASSIST_ICON`, `STOP_ICON` are shared with
  [AssistBox](../chat-ext/AssistBox.md).

## Use

`FieldTemplates.TEMPLATES` is `{ name: html }`, given to a
[ResonantView](../resonant/ResonantView.md) as its `templates`
([FieldForm](FieldForm.md) does).

## Adding a field type

Add a template under `field:<type>` here (and its properties to `ROW_PROPS`
when it reads any). Nothing else changes: a field of that type takes it, and
until then it is drawn as a text line.

## Globals

None.
