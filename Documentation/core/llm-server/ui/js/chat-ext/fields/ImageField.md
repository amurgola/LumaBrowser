# ImageField

`core/llm-server/ui/js/chat-ext/fields/ImageField.js`

`type: 'image'`: stored as `{ b64, mime }`. Upload, or Generate (unless
`generate: false`) from `genFromKey` on the sibling model or a quick prompt,
composed as `promptPrefix, <rootModel[styleFromKey]>, subject` with
`modelFromKey`, `width`/`height` (512) and `steps` (24). A failure shows under
the field.

## Methods

- `field({ field, model })`: the `image` template's `src` and `canGenerate`.
- `fieldUpload(row, spec, event)`: reads the picked file; `fieldGenerate(row, spec)`: generates, `row.busy` while it runs, a failure in `row.error`.
