# DefaultsForm

`core/llm-server/ui/js/setup-ui/defaults/DefaultsForm.js`

Reads the Defaults card's rows into the setDefaults payload; optional rows are sent only when the card draws them.

## Methods

- `read(values)` (`values`: `{ [control id]: value }` from `DefaultsRows.values`, a switch's boolean, any other control's string); `thinking(position)`: `'off'` is `noThink`, any other position clears it. The optional rows are RAM pin, tool router, the MoE GPU cache switch (sent inverted as `noMoeGpuCache`) and the OpenVINO device (extra flags are no longer in the card; the per-model Tune dialog saves them) (`openvinoDevice`, `''` sent as null for Auto).

## Globals

None.

## Changes (2026-11-09, helper model)

`_helper(doc, payload)`: `payload.helperModel = { enabled, modelPath?, contextSize? }` only when the toggle rendered, the file and window only when their rows did.

## Changes only

`DefaultsForm.changes(rendered, current)`: the fields of `current` whose value differs from `rendered` (both from `read`), compared by JSON so the helper model block is compared by value and sent whole. A control that appeared since the draw counts as changed; with no draw on record every field is returned. [DefaultsCard](DefaultsCard.md) saves this instead of the whole form.

## Changes (2026-11-22, framework refactor)

`read(doc)` returns only `modelPath`, `contextSize`, `noThink`, `reasoningEffort` and, when rendered, `groupRouter`, `groupRouterPinRam` and `helperModel`. `runtimeId` (now a record of what serves the model) and every framework option are no longer read: the Frameworks card saves those per framework with `setFrameworkOption`.

## Changes (2026-12-13, ResonantJs view)

`read(values)` reads the rows' values instead of the document, so it is a pure function of what the view holds; an optional row is sent when its id is among the values.
