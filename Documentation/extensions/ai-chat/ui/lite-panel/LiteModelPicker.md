# LiteModelPicker

`extensions/ai-chat/ui/lite-panel/LiteModelPicker.js`

The side panel header's model select as view data.

## Methods

- `LiteModelPicker.state(models, selectedRef)`: `{ modelOptions, pickedModel,
  modelsListed }`: one option per model (`ref`, `label || ref`) with the selected ref
  picked (the first when it is not listed); with no models a single "No model
  configured" option and `modelsListed: false` (the select is disabled).

## Globals

None.
