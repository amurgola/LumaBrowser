# SchemaFieldRenderer

`core/llm-server/ui/js/chat-ext/SchemaFieldRenderer.js`

Turns chat-mode schema fields over their model into the
[FieldForm](../forms/FieldForm.md) fields they are drawn as (the
[FieldTemplates](../forms/FieldTemplates.md) kinds), dispatching on
`field.type` to the field kinds in `fields/`; writes each committed edit back
into the model the field belongs to, and hands the actions a field's template
names to its kind. One per form.

## Methods

- `new SchemaFieldRenderer({ api, form, fieldClasses = FIELD_CLASSES })`:
  `form()` returns the FieldForm once mounted.
- `formField(field, model, siblingModel, rootModel)` returns the FieldForm
  field: the label (`SchemaFieldRenderer.label(field, required)`: with " *" when
  required), the hint as the help line,
  `half` as `cm-x-half`, a plain textarea's `rows` (`field.rows`, else
  `TEXTAREA_ROWS`, 2, as the forms always drew it), the model's value (objects are the kind's business),
  then the kind's own properties. A type no kind handles is drawn by its own
  template (`toggle`, `number`, `textarea`) or as a text line. A `text` or
  `textarea` field with `assist()` becomes `assist` / `assist-area`.
- `handlers()`: `fieldAssist` (an [AssistField](AssistField.md) per row) and
  every name in `ACTIONS`, each sent to the kind's method of that name with
  `(row, spec, event)`.
- `commit(row)`: the row's value into `model[field.key]`.
- Kinds: [TextInputField](fields/TextInputField.md), [SelectField](fields/SelectField.md),
  [ButtonField](fields/ButtonField.md), [GroupField](fields/GroupField.md),
  [SectionField](fields/SectionField.md), [ImageField](fields/ImageField.md),
  [CharArtField](fields/CharArtField.md), [RepeaterField](fields/RepeaterField.md),
  all extending [SchemaField](fields/SchemaField.md).
