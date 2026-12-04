# ImageApiInputs

`core/image-server/api/ImageApiInputs.js`

Reads what an outside caller sends for an image job
([ImageApiService](ImageApiService.md)) into the values the image stack takes.
Every problem is `{ error }` naming the field.

## Methods

- `prompt(input, tool)` (static): trimmed, required, at most
  `MAX_PROMPT_CHARS` (8000).
- `settings(input)` (static): `steps`, `cfgScale`, `sampler`, `scheduler`,
  `negativePrompt` checked by the tune's own rules (`ImageTuneFields.clean`,
  so the same ranges and sd.cpp names), plus `seed` (0..4294967295; absent or
  -1 picks a random one so the reply can name it). Returns `{ settings,
  explicit }`, `explicit` being the quality fields given.
- `size(input)` (static): `width` and `height` together (64..4096), or a named
  `aspect` (`ASPECTS`: square, portrait, landscape, tall, wide), or nothing.
- `count(input)` (static): 1..`MAX_COUNT` (4).
- `timeoutMs(input)` (static): `timeoutSeconds`, default 280, max 1800.
- `picture(input, field)`: `input[field]` as base64 or a `data:image/png` or
  `jpeg` URL, or `input[field + 'Path']` as an absolute local file; PNG or
  JPEG only, at most 32 MB. `{ base64, width, height }`, `{ missing: true }`
  or `{ error }`.
- `references(input)`: `references: [{ image | imagePath, use }]` read in
  order as `{ id: 'references[i]', use, content }`.

A local path is read with whatever access the app has; the gateway's own
guards (network rule, API key, foreign-page guard) decide who may call it.
