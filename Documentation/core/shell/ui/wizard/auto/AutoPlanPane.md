# AutoPlanPane

`core/shell/ui/wizard/auto/AutoPlanPane.js` (ES module)

Automatic Setup's plan preview, drawn as the shared plan pane ([AutoPlanView.pane](../../../../llm-server/ui/js/wizard/AutoPlanView.md), the same
card as the LLM tab's Automatic Setup).

## Methods

- `pane()`: a "Reading your hardware and choosing models…" callout while `core.llmServer.planAutoSetup({ wantImage,
  wantMusic })` runs (once; a failure becomes the error view), then the plan card: tier line, model (quant badge only
  for non-plain personas), download line, plain-English summary ([PlanText](../PlanText.md)) and the actions Set it up,
  Change answer (or for chat, Chat only / Add image generation), Customize instead (to the guided Workflow step).
- `fill()`: into the pane on screen, the existing-checkpoint select (`core.imageServer.scanExistingLibraries`; picking
  one links it and drops the image download, undoable through `basePlan`) and the disk line
  (`core.llmServer.getStorageInfo`: "Needs ... you have ... free", a warning under 110%).

## Globals

Reads `window.ipcBridge.invoke`.
