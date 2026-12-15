# ImageRecommendPane

`core/shell/ui/wizard/image/ImageRecommendPane.js` (ES module)

The image recommendation, a shared plan card: the runtime for this host plus the catalog model that fits one card
([ImageStep.offerPane](../../../../llm-server/ui/js/wizard/ImageStep.md), head "Recommended image setup", with its hardware warning), or the linked
checkpoint ("Your existing image model").

## Methods

- `pane()`: a resolving callout while it reads `core.imageServer.getRuntimesView`, `core.imageServer.modelCatalog` and
  `core.llmServer.getWizardHardware`; picks with ImageRuntimePicker and ImageModelBudget (per card: sd.cpp cannot split
  an image model). Errors: "Image server is not available on this build: ...", "Couldn’t load the image catalog...",
  "No compatible image runtime for this platform.". "Download & set up" or "Link & set up" runs the runner; Back
  returns to the ask view.

## Globals

Reads `window.ipcBridge.invoke`.
