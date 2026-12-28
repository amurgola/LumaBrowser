# SchemaCard

`core/llm-server/ui/js/chat-ext/SchemaCard.js`

The schema form card shared by the modal and inline presentations: head, the
fields (a [FieldForm](../forms/FieldForm.md) built by
[SchemaFieldRenderer](SchemaFieldRenderer.md)) with `showIf` visibility,
required-field validation (`required`, or `requiredIf` for a field that is
required only in one of the form's flows) and the Cancel / submit foot. The card is a
[ResonantView](../resonant/ResonantView.md).

## Methods

- `new SchemaCard(schema, opts, close, { inline })`: `schema: { title?,
  subtitle?, submitLabel?, fields }`; `opts.api` defaults to
  `window.llmDiagAPI`; `opts.initial` is deep-copied into the model;
  `opts.resolve(model)` (async, optional) turns the filled model into what the
  card closes with, for a form whose submit does work (creating what it
  describes). An error it throws is shown in `.cm-schema-err` and the card
  stays open; a second submit while it runs is ignored, and a card cancelled
  meanwhile stays closed.
  `inline` draws a `.luma-modal--inline` card, otherwise a
  `.luma-modal-overlay` whose backdrop click cancels around a
  `cm-schema--modal` card.
- `mount(host)` draws the card into `host`, replacing what it holds; the
  fields go into `.luma-modal-body`. Submit with missing required fields
  shows "Please fill in: <labels>" in `.cm-schema-err`; otherwise
  `close(model)`, or `close(await opts.resolve(model))`. Cancel is
  `close(null)`.
- `unmount()`, `form` (the FieldForm), `settled()`.
- `SchemaCard.isVisible(field, model)`: `showIf { key, equals }`, `{ key, in: [] }`
  or a bare `{ key }` (truthy). Visibility refreshes on every committed edit
  (`change`: on blur for typed text).
- `SchemaCard.isRequired(field, model)`: `required`, or `requiredIf` (a
  condition in `showIf`'s forms) while it holds. The label of a `requiredIf`
  field gains and loses its " *" as the condition changes.
- `SchemaCard.missingFields(schema, model)`: required, visible, and `null` or `''`.

## Globals

Reads `window.llmDiagAPI` (default api).
