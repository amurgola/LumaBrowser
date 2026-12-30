# SdcppPayload

`core/image-server/server/image/SdcppPayload.js`

Reads sd-server job payloads (progress, previews, failure messages), whose field
names vary across builds, parses environment budgets and caps the step count
a request may ask for.

## Methods

- `SdcppPayload.progressOf(data)` looks in `data.progress`, then
  `data.status_detail`, then `data.preview`, then `data` itself for a numeric step
  (`step`, `current_step`, `sample_step`) and total (`total_steps`, `steps`,
  `sample_steps`); the first holder with either wins. Returns `{ step, totalSteps }`
  (either may be null) or `null` when none is present. Current sd-server builds
  report the counter only inside the `preview` object, and only while a preview
  mode is on, which is why the request bodies always ask for one.
- `SdcppPayload.previewOf(data)` returns `{ bytes, mime }` from
  `data.preview.b64_json` or `.b64` (mime defaults to `image/png`), else `null`.
- `SdcppPayload.errorMessage(err)` returns a readable message: strings as-is,
  objects via `message`, `error`, `detail`, else their JSON; `null` gives `''`.
- `SdcppPayload.stringify(value)` is JSON for objects, the string for strings,
  `String(value)` when JSON fails.
- `SdcppPayload.positiveInt(value, fallback)` is `parseInt` when positive, else `fallback`.
- `SdcppPayload.stepCount(steps, fallback)` is `steps`, else `fallback`, never above
  `SdcppPayload.MAX_STEPS` (100). sd-server takes 1 to 100 steps: builds up to
  master-1088 clamped a larger count, later ones answer it with HTTP 400, and the
  Tune panel allows up to 150.

## Why

sd-server reports a failed job's reason as either a string or a structured
object. `new Error(object)` flattens the latter to the literal "[object Object]",
which then propagates through every layer and masks the real sd.cpp cause (the
exact symptom edit_image was hitting).
