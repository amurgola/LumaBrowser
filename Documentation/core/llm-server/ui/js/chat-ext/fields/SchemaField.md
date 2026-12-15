# SchemaField

`core/llm-server/ui/js/chat-ext/fields/SchemaField.js`

Base class for one schema field kind in the chat-mode setup forms: it says
which [FieldTemplates](../../forms/FieldTemplates.md) field a schema field is
drawn as, and runs the actions that field's template names. Contract (tested
for every class in `SchemaFieldRenderer.FIELD_CLASSES`): a static `types`
array that no other class claims. `spec` is `{ field, model, siblingModel,
rootModel, api, ref, renderer, form(), row(), write(value) }`; a kind writes
into `spec.model[spec.field.key]` and what the user sees into its row.

## Methods

- `static get types()` (unimplemented: throws).
- `field(spec)`: the FieldForm properties this kind adds (type, kind properties, nested fields); default `{}`.
- Action methods are named after the handler a template names (`fieldRun`, `fieldUpload`, ...) and get `(row, spec, event)`.
