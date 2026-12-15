# SchemaCard

`core/llm-server/ui/js/chat-ext/SchemaCard.js`

The schema form card shared by the modal and inline presentations: head, the
fields (a [FieldForm](../forms/FieldForm.md) built by
[SchemaFieldRenderer](SchemaFieldRenderer.md)) with `showIf` visibility,
required-field validation and the Cancel / submit foot. The card is a
[ResonantView](../resonant/ResonantView.md).

## Methods

- `new SchemaCard(schema, opts, close, { inline })`: `schema: { title?,
  subtitle?, submitLabel?, fields }`; `opts.api` defaults to
  `window.llmDiagAPI`; `opts.initial` is deep-copied into the model.
  `inline` draws a `.luma-modal--inline` card, otherwise a
  `.luma-modal-overlay` whose backdrop click cancels around a
  `cm-schema--modal` card.
- `mount(host)` draws the card into `host`, replacing what it holds; the
  fields go into `.luma-modal-body`. Submit with missing required fields
  shows "Please fill in: <labels>" in `.cm-schema-err`; otherwise
  `close(model)`. Cancel is `close(null)`.
- `unmount()`, `form` (the FieldForm), `settled()`.
- `SchemaCard.isVisible(field, model)`: `showIf { key, equals }`, `{ key, in: [] }`
  or a bare `{ key }` (truthy). Visibility refreshes on every committed edit
  (`change`: on blur for typed text).
- `SchemaCard.missingFields(schema, model)`: required, visible, and `null` or `''`.

## Globals

Reads `window.llmDiagAPI` (default api).
