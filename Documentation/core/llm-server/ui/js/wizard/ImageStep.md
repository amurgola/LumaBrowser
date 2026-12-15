# ImageStep

`core/llm-server/ui/js/wizard/ImageStep.js`

Step 5, optional image generation. One fixed title across its views: ask (the quality-first model for this hardware via [ImageModelBudget](../setup/ImageModelBudget.md), the runtime via [ImageRuntimePicker](../setup/ImageRuntimePicker.md), checkpoints already in ComfyUI / Forge / SD WebUI first), progress with Cancel, done, error with Try again. Without an image API or catalog it offers only Start chatting.

## Methods

- `ImageStep.render(wizard)`; `ImageStep.offerPane(runtime, model, actions, { head })`: the offer as a `rec` pane keyed `imageOffer` (head "Add local image generation" unless given; image checkpoints already on disk go above it).
- `ImageStep.hardwareWarnings(runtime)`: a warn callout when the runtime reports its hardware is not ready, else none.
- `ImageStep.donePane(rec, found, { lines, actions })`: "Image generation ready" ("<name> is linked ... No download needed." or "<name> is downloaded ..."). `offerPane`, `hardwareWarnings` and `donePane` are shared with the first-run window's image step.

## Globals

None.
